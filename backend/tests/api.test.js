const fs = require('fs');
const path = require('path');
const request = require('supertest');
const app = require('../src/app');
const { db } = require('../src/config/database');
const { User, QuizAttempt } = require('../src/models');

const PASSWORD = 'Password123';
const COURSE = { course_code: 'CS1', title: 'Intro', credits: 3, semester: 'Fall', year: 2026 };
const QUIZ = { title: 'Quiz', total_questions: 2, total_marks: 3, quiz_type: 'graded', is_published: true };

/** Small client: as(token).get('/courses') */
const as = (token) => Object.fromEntries(['get', 'post', 'put', 'delete'].map((method) => [
    method,
    (url, body) => {
        const call = request(app)[method](`/api${url}`);
        if (token) call.set('Authorization', `Bearer ${token}`);
        return body ? call.send(body) : call;
    },
]));
const anyone = as(null);

async function account(role, name = role) {
    const email = `${name}@example.com`;
    const created = await anyone.post('/auth/register', {
        email, password: PASSWORD, first_name: name, last_name: 'Test',
    });
    if (role !== 'student') await User.query().findById(created.body.user.id).patch({ role });
    return { ...as(created.body.token), ...created.body, email };
}

let admin;
let teacher;
let student;

beforeAll(async () => {
    await db.migrate.rollback(undefined, true);
    await db.migrate.latest();
});

beforeEach(async () => {
    await db.raw('TRUNCATE users, courses, achievements CASCADE');
    [admin, teacher, student] = [await account('admin'), await account('teacher'), await account('student')];
});

afterAll(() => db.destroy());

const createCourse = async (values = {}) => (
    await teacher.post('/courses', { ...COURSE, ...values })
).body.course;

describe('accounts', () => {
    test('registration never grants a role or returns the password hash', async () => {
        const res = await anyone.post('/auth/register', {
            email: 'x@example.com', password: PASSWORD, first_name: 'X', last_name: 'Y', role: 'teacher',
        });
        expect(res.status).toBe(201);
        expect(res.body.user.role).toBe('student');
        expect(JSON.stringify(res.body)).not.toContain('password_hash');
    });

    test('login, profile and token refresh', async () => {
        const login = await anyone.post('/auth/login', { email: student.email, password: PASSWORD });
        expect(login.status).toBe(200);
        expect(login.body.dashboard.totalCourses).toBe(0);
        const refreshed = await anyone.post('/auth/refresh', { refreshToken: login.body.refreshToken });
        const profile = await as(refreshed.body.token).get('/auth/profile');
        expect(profile.body.user.email).toBe(student.email);
        expect((await anyone.post('/auth/login', { email: student.email, password: 'wrong' })).status).toBe(401);
    });

    test('updating the profile returns the new values and ignores other fields', async () => {
        const res = await student.put('/auth/profile', { major: 'Physics', role: 'admin' });
        expect(res.body.user).toMatchObject({ major: 'Physics', role: 'student' });
    });

    test('changing the password ends older sessions', async () => {
        const res = await student.put('/auth/password', { currentPassword: PASSWORD, newPassword: 'NewPassword1' });
        expect(res.status).toBe(200);
        expect((await student.get('/auth/profile')).status).toBe(401);
        expect((await anyone.post('/auth/refresh', { refreshToken: student.refreshToken })).status).toBe(401);
        expect((await as(res.body.token).get('/auth/profile')).status).toBe(200);
    });

    test('duplicate emails and missing tokens are refused', async () => {
        const again = await anyone.post('/auth/register', {
            email: student.email, password: PASSWORD, first_name: 'A', last_name: 'B',
        });
        expect(again.status).toBe(400);
        expect((await anyone.get('/courses')).status).toBe(401);
    });
});

describe('courses', () => {
    test('teachers create and edit their own courses only', async () => {
        const course = await createCourse({ is_active: false });
        expect(course.is_active).not.toBe(false); // not a field teachers can set
        const updated = await teacher.put(`/courses/${course.id}`, { ...COURSE, title: 'New title' });
        expect(updated.body.course.title).toBe('New title');

        const other = await account('teacher', 'other');
        expect((await other.put(`/courses/${course.id}`, COURSE)).status).toBe(403);
        expect((await student.post('/courses', { ...COURSE, course_code: 'X' })).status).toBe(403);
        expect((await teacher.post('/courses', COURSE)).status).toBe(409);
    });

    test('students can enroll, and only managers see who did', async () => {
        const course = await createCourse();
        expect((await student.get(`/courses/${course.id}/assignments`)).status).toBe(403);
        expect((await student.post(`/courses/${course.id}/enroll`)).status).toBe(200);
        expect((await student.get(`/courses/${course.id}/assignments`)).status).toBe(200);
        expect((await student.get('/courses/my-courses')).body.courses[0].id).toBe(course.id);

        const forStudent = (await student.get(`/courses/${course.id}`)).body.course;
        expect(forStudent.enrollments).toBeUndefined();
        expect(forStudent.instructor).toEqual({ id: teacher.user.id, first_name: 'teacher', last_name: 'Test' });

        const forTeacher = await teacher.get(`/courses/${course.id}`);
        expect(forTeacher.body.course.enrollments[0].student.email).toBe(student.email);
        expect(JSON.stringify(forTeacher.body)).not.toContain('password_hash');
        expect((await teacher.get('/courses/my-courses')).body.courses[0].enrollments).toHaveLength(1);
    });

    test('the total follows the search', async () => {
        await createCourse();
        await createCourse({ course_code: 'BIO1', title: 'Biology' });
        const res = await student.get('/courses?search=bio&page=abc&limit=-5');
        expect(res.body.courses).toHaveLength(1);
        expect(res.body.pagination).toMatchObject({ page: 1, total: 1 });
    });

    test('unknown and malformed ids are client errors', async () => {
        expect((await student.get('/courses/not-a-uuid')).status).toBe(400);
        expect((await student.get('/courses/00000000-0000-4000-8000-000000000000')).status).toBe(404);
    });

    test('materials: type check, members only, login needed to download', async () => {
        const course = await createCourse();
        const upload = (name) => request(app).post(`/api/courses/${course.id}/materials`)
            .set('Authorization', `Bearer ${teacher.token}`)
            .attach('file', Buffer.from('hello'), name);
        expect((await upload('page.html')).status).toBe(400);
        const res = await upload('notes.pdf');
        expect(res.status).toBe(201);
        const url = res.body.material.file_url;
        try {
            expect((await request(app).get(url)).status).toBe(401);
            expect((await request(app).get(url).set('Authorization', `Bearer ${student.token}`)).status).toBe(200);
            expect((await student.get(`/courses/${course.id}/materials`)).status).toBe(403);
        } finally {
            fs.unlinkSync(path.join(__dirname, '..', url));
        }
    });

    test('assignments need a title and a due date', async () => {
        const course = await createCourse();
        const url = `/courses/${course.id}/assignments`;
        expect((await teacher.post(url, { title: 'Essay' })).status).toBe(400);
        expect((await teacher.post(url, { title: 'Essay', due_date: '2030-01-01' })).status).toBe(201);
    });

    test('only admins delete courses, which hides them', async () => {
        const course = await createCourse();
        expect((await teacher.delete(`/courses/${course.id}`)).status).toBe(403);
        expect((await admin.delete(`/courses/${course.id}`)).status).toBe(200);
        expect((await student.get('/courses')).body.courses).toHaveLength(0);
        expect((await student.post(`/courses/${course.id}/enroll`)).status).toBe(404);
    });
});

describe('quizzes', () => {
    let quiz;
    let questions;

    beforeEach(async () => {
        const course = await createCourse();
        await student.post(`/courses/${course.id}/enroll`);
        quiz = (await teacher.post('/quizzes', { ...QUIZ, course_id: course.id })).body.quiz;
        const add = async (body) => (await teacher.post(`/quizzes/${quiz.id}/questions`, body)).body.question;
        questions = [
            await add({ question_type: 'multiple_choice', question_text: 'Q1', correct_answer: 'B', options: { A: '1', B: '2' }, marks: 2 }),
            await add({ question_type: 'short_answer', question_text: 'Q2', correct_answer: 'stack, lifo', marks: 1 }),
        ];
    });

    const start = async () => (await student.post(`/quizzes/${quiz.id}/start`)).body.attempt_id;

    test('answers stay hidden until the attempt is finished', async () => {
        const hidden = async () => {
            const body = (await student.get(`/quizzes/${quiz.id}`)).body;
            return body.quiz.questions.every((q) => !('correct_answer' in q));
        };
        expect(await hidden()).toBe(true);
        expect(JSON.stringify((await student.get('/quizzes/available')).body)).not.toContain('correct_answer');
        const attempt = await start();
        expect(await hidden()).toBe(true);
        expect((await student.get(`/quizzes/attempts/${attempt}/results`)).status).toBe(404);
        await student.post(`/quizzes/attempts/${attempt}/submit`, { answers: {} });
        expect(await hidden()).toBe(false);
    });

    test('a full attempt is scored, saved and cannot be repeated', async () => {
        const attempt = await start();
        expect(await start()).toBe(attempt); // resumes instead of starting again
        const res = await student.post(`/quizzes/attempts/${attempt}/submit`, {
            answers: { [questions[0].id]: 'b', [questions[1].id]: 'a queue' },
        });
        expect(res.body.results).toMatchObject({ score: 2, total_marks: 3, percentage: 66.67, timed_out: false });

        expect((await student.post(`/quizzes/attempts/${attempt}/submit`, { answers: {} })).status).toBe(400);
        expect((await student.post(`/quizzes/${quiz.id}/start`)).status).toBe(403);
        expect((await student.get(`/quizzes/attempts/${attempt}/results`)).body.results.percentage).toBe(66.67);
        expect((await student.get('/quizzes/history')).body.history).toHaveLength(1);
        expect((await student.get('/users/dashboard')).body.dashboard).toMatchObject({ averageScore: 66.67, studyStreak: 1 });
        expect((await teacher.get(`/quizzes/${quiz.id}/stats`)).body.stats).toMatchObject({ totalAttempts: 1, averageScore: 66.67 });

        const [entry] = (await student.get(`/quizzes/${quiz.id}/leaderboard`)).body.leaderboard;
        expect(Object.keys(entry.student).sort()).toEqual(['first_name', 'id', 'last_name']);
    });

    test('the study streak grows on consecutive days and then resets', async () => {
        const finishedOn = async (daysAgo) => {
            const end = new Date();
            end.setDate(end.getDate() - daysAgo);
            await QuizAttempt.query().delete();
            await QuizAttempt.query().insert({
                student_id: student.user.id, quiz_id: quiz.id, is_completed: true, end_time: end.toISOString(),
            });
            await User.updateStudyStreak(student.user.id);
            return (await User.query().findById(student.user.id)).study_streak;
        };
        await User.query().findById(student.user.id).patch({ study_streak: 4 });
        expect(await finishedOn(0)).toBe(4);
        expect(await finishedOn(1)).toBe(5);
        expect(await finishedOn(3)).toBe(1);
    });

    test('answers sent after the time limit score nothing', async () => {
        await teacher.put(`/quizzes/${quiz.id}`, { ...QUIZ, time_limit: 1 });
        const attempt = await start();
        await QuizAttempt.query().findById(attempt).patch({ start_time: new Date(Date.now() - 120000).toISOString() });
        const res = await student.post(`/quizzes/attempts/${attempt}/submit`, { answers: { [questions[0].id]: 'B' } });
        expect(res.body.results).toMatchObject({ score: 0, timed_out: true });
    });

    test('outsiders cannot read, take or change the quiz', async () => {
        const outsider = await account('student', 'outsider');
        const other = await account('teacher', 'other');
        const attempt = await start();
        expect((await outsider.get(`/quizzes/${quiz.id}`)).status).toBe(403);
        expect((await outsider.post(`/quizzes/${quiz.id}/start`)).status).toBe(403);
        expect((await outsider.post(`/quizzes/attempts/${attempt}/submit`, { answers: {} })).status).toBe(404);
        expect((await other.delete(`/quizzes/${quiz.id}`)).status).toBe(403);
        expect((await student.post(`/quizzes/attempts/${attempt}/submit`, {})).status).toBe(400);
    });

    test('unpublished quizzes are hidden from students', async () => {
        await teacher.put(`/quizzes/${quiz.id}`, { ...QUIZ, is_published: false });
        expect((await student.get(`/quizzes/${quiz.id}`)).status).toBe(404);
        expect((await student.post(`/quizzes/${quiz.id}/start`)).status).toBe(403);
        expect((await teacher.get(`/quizzes/${quiz.id}`)).body.quiz.questions[0].correct_answer).toBe('B');
    });
});

describe('administration', () => {
    test('students and teachers are refused', async () => {
        expect((await student.get('/admin/users')).status).toBe(403);
        expect((await teacher.get('/admin/analytics')).status).toBe(403);
    });

    test('lists, updates and deactivates users', async () => {
        const list = await admin.get('/admin/users?search=stud&role=student');
        expect(list.body.pagination.total).toBe(1);
        expect(JSON.stringify(list.body)).not.toContain('password_hash');

        const url = `/admin/users/${student.user.id}`;
        expect((await admin.get(url)).status).toBe(200);
        expect((await admin.put(url, { gpa: 3.5 })).body.user.gpa).toBe(3.5);
        expect((await admin.put(url, { gpa: 9 })).status).toBe(400);
        await admin.delete(url);
        expect((await student.get('/auth/profile')).status).toBe(401);
        expect((await admin.delete(`/admin/users/${admin.user.id}`)).status).toBe(400);
    });

    test('bulk-created users can log in', async () => {
        const users = [{ email: 'new@example.com', first_name: 'N', last_name: 'U', role: 'teacher', password: PASSWORD }];
        expect((await admin.post('/admin/users/bulk-create', { users })).status).toBe(201);
        expect((await anyone.post('/auth/login', { email: 'new@example.com', password: PASSWORD })).status).toBe(200);
        expect((await admin.post('/admin/users/bulk-create', { users: [{ email: 'a@b.co' }] })).status).toBe(400);
        const removed = await admin.post('/admin/users/bulk-delete', { user_ids: [student.user.id, admin.user.id] });
        expect(removed.body.affected_count).toBe(1);
    });

    test('analytics and health use real data', async () => {
        await createCourse();
        const { analytics } = (await admin.get('/admin/analytics')).body;
        expect(analytics.overview).toMatchObject({ total_users: 3, total_courses: 1 });
        expect(analytics.user_distribution).toEqual({ admin: 1, teacher: 1, student: 1 });
        expect((await admin.get('/admin/health')).body.services).toEqual({ database: 'connected', ai: 'not configured' });
    });
});

describe('other endpoints', () => {
    test('AI routes explain that no key is configured', async () => {
        const res = await student.post('/ai/chat', { message: 'Hello' });
        expect(res.status).toBe(503);
        expect(res.body.message).toContain('OPENAI_API_KEY');
        expect((await student.post('/ai/grade-essay', { essay: 'x'.repeat(60) })).status).toBe(403);
        expect((await student.get('/ai/chat/history')).body.history).toEqual([]);
    });

    test('notifications belong to one user', async () => {
        const [row] = await db('notifications').insert({ user_id: student.user.id, title: 'Hi' }).returning('*');
        expect((await teacher.put(`/users/notifications/${row.id}/read`)).status).toBe(404);
        expect((await student.put(`/users/notifications/${row.id}/read`)).status).toBe(200);
        expect((await student.get('/users/notifications')).body).toMatchObject({ unread: 0 });
    });

    test('health check and unknown routes', async () => {
        expect((await anyone.get('/health')).body.status).toBe('OK');
        expect((await anyone.get('/nope')).status).toBe(404);
    });

    test('demo data can be added twice without duplicates', async () => {
        await db.seed.run();
        await db.seed.run();
        const login = await anyone.post('/auth/login', { email: 'student@unimaster.test', password: PASSWORD });
        expect(login.body.dashboard.totalCourses).toBe(1);
    });
});
