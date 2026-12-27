const { hashPassword } = require('../src/config/auth');

// Sample accounts for local development. All of them use this password.
const PASSWORD = 'Password123';

exports.seed = async function seed(knex) {
    if (process.env.NODE_ENV === 'production') throw new Error('Demo data must not be added in production.');
    if (await knex('users').where('email', 'admin@unimaster.test').first()) return;

    const password_hash = await hashPassword(PASSWORD);
    const [, teacher, student] = await knex('users').insert([
        { email: 'admin@unimaster.test', first_name: 'Demo', last_name: 'Admin', role: 'admin', password_hash },
        { email: 'teacher@unimaster.test', first_name: 'Demo', last_name: 'Teacher', role: 'teacher', password_hash },
        { email: 'student@unimaster.test', first_name: 'Demo', last_name: 'Student', role: 'student', student_id: 'S001', password_hash },
    ]).returning('*');

    const [course] = await knex('courses').insert({
        course_code: 'CS101', title: 'Introduction to Computer Science', instructor_id: teacher.id,
        credits: 3, semester: 'Fall', year: new Date().getFullYear(), department: 'Computer Science',
    }).returning('*');
    await knex('enrollments').insert({ student_id: student.id, course_id: course.id });

    const [quiz] = await knex('quizzes').insert({
        course_id: course.id, created_by: teacher.id, title: 'Data structures basics',
        total_questions: 2, total_marks: 2, quiz_type: 'practice', is_published: true, time_limit: 5,
    }).returning('*');
    await knex('questions').insert([
        {
            quiz_id: quiz.id, question_type: 'multiple_choice', order_index: 1, correct_answer: 'B',
            question_text: 'Which data structure is last in, first out?',
            options: { A: 'Queue', B: 'Stack', C: 'Tree', D: 'Graph' },
        },
        {
            quiz_id: quiz.id, question_type: 'true_false', order_index: 2, correct_answer: 'true',
            question_text: 'Binary search needs sorted data.',
        },
    ]);
};
