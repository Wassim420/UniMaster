/**
 * DataManager.js
 * Handles all data persistence (LocalStorage) and Entity CRUD operations.
 */
class DataManager {
    constructor() {
        this.STORAGE_KEY = 'unimaster_db_v2';
        this.init();
    }

    init() {
        if (!localStorage.getItem(this.STORAGE_KEY)) {
            this.resetData();
        }
    }

    resetData() {
        const initialData = {
            users: [
                { id: 1, name: 'Admin User', email: 'admin@app.com', password: 'admin123', role: 'Admin', status: 'Active', registrationDate: isoDate(-344) },
                { id: 2, name: 'John Student', email: 'user@app.com', password: 'user123', role: 'Student', status: 'Active', registrationDate: isoDate(-327) },
                { id: 3, name: 'Dr. Professor', email: 'prof@app.com', password: 'prof123', role: 'Professor', status: 'Active', registrationDate: isoDate(-349) },
                { id: 4, name: 'Director Smith', email: 'dir@app.com', password: 'dir123', role: 'Direction', status: 'Active', registrationDate: isoDate(-354) },
                { id: 5, name: 'Sarah Johnson', email: 'sarah.j@app.com', password: 'user123', role: 'Student', status: 'Active', registrationDate: isoDate(-313) },
                { id: 6, name: 'Dr. Williams', email: 'williams@app.com', password: 'prof123', role: 'Professor', status: 'Active', registrationDate: isoDate(-339) },
                { id: 7, name: 'Mike Chen', email: 'mike.c@app.com', password: 'user123', role: 'Student', status: 'Active', registrationDate: isoDate(-308) },
                { id: 8, name: 'Emily Brown', email: 'emily.b@app.com', password: 'user123', role: 'Student', status: 'Active', registrationDate: isoDate(-303) },
                { id: 9, name: 'Dr. Taylor', email: 'taylor@app.com', password: 'prof123', role: 'Professor', status: 'Active', registrationDate: isoDate(-334) },
                { id: 10, name: 'Alex Turner', email: 'alex.t@app.com', password: 'user123', role: 'Student', status: 'Inactive', registrationDate: isoDate(-298) }
            ],
            coursesManage: [
                { id: 1, code: 'CS101', name: 'Intro to Computer Science', credits: 3, semester: 'Fall', department: 'Computer Science', professorId: 3, capacity: 30, enrolled: 25, status: 'Active' },
                { id: 2, code: 'MATH201', name: 'Advanced Mathematics', credits: 4, semester: 'Fall', department: 'Mathematics', professorId: 3, capacity: 25, enrolled: 20, status: 'Active' },
                { id: 3, code: 'PHY101', name: 'Physics I', credits: 3, semester: 'Fall', department: 'Physics', professorId: 6, capacity: 30, enrolled: 28, status: 'Active' },
                { id: 4, code: 'CS201', name: 'Data Structures', credits: 4, semester: 'Fall', department: 'Computer Science', professorId: 3, capacity: 25, enrolled: 22, status: 'Active' },
                { id: 5, code: 'MATH101', name: 'Calculus I', credits: 4, semester: 'Fall', department: 'Mathematics', professorId: 9, capacity: 35, enrolled: 30, status: 'Active' },
                { id: 6, code: 'PHY201', name: 'Quantum Physics', credits: 4, semester: 'Fall', department: 'Physics', professorId: 6, capacity: 20, enrolled: 15, status: 'Active' },
                { id: 7, code: 'CS301', name: 'Algorithms', credits: 3, semester: 'Spring', department: 'Computer Science', professorId: 3, capacity: 25, enrolled: 0, status: 'Inactive' }
            ],
            assignments: [
                { id: 1, title: 'Midterm Project', courseId: 1, dueDate: isoDate(8), maxPoints: 100, description: 'Build a web application', status: 'Active' },
                { id: 2, title: 'Lab Report 1', courseId: 1, dueDate: isoDate(3), maxPoints: 50, description: 'Complete lab exercises', status: 'Active' },
                { id: 3, title: 'Problem Set 3', courseId: 2, dueDate: isoDate(6), maxPoints: 100, description: 'Solve calculus problems', status: 'Active' },
                { id: 4, title: 'Physics Experiment', courseId: 3, dueDate: isoDate(5), maxPoints: 75, description: 'Lab experiment report', status: 'Active' },
                { id: 5, title: 'Binary Trees', courseId: 4, dueDate: isoDate(7), maxPoints: 100, description: 'Implement binary search tree', status: 'Active' },
                { id: 6, title: 'Derivatives Quiz', courseId: 5, dueDate: isoDate(4), maxPoints: 50, description: 'Online quiz on derivatives', status: 'Active' },
                { id: 7, title: 'Final Project', courseId: 1, dueDate: isoDate(24), maxPoints: 200, description: 'Comprehensive final project', status: 'Active' }
            ],
            submissions: [
                { id: 1, studentId: 2, assignmentId: 1, submissionDate: isoDate(-4), grade: 85, feedback: 'Good work! Well structured code.', status: 'Graded' },
                { id: 2, studentId: 5, assignmentId: 1, submissionDate: isoDate(-3), grade: null, feedback: '', status: 'Pending' },
                { id: 3, studentId: 2, assignmentId: 2, submissionDate: isoDate(-2), grade: 95, feedback: 'Excellent work!', status: 'Graded' },
                { id: 4, studentId: 7, assignmentId: 1, submissionDate: isoDate(-5), grade: 90, feedback: 'Very good implementation.', status: 'Graded' },
                { id: 5, studentId: 8, assignmentId: 2, submissionDate: isoDate(-1), grade: 88, feedback: 'Well done.', status: 'Graded' },
                { id: 6, studentId: 5, assignmentId: 3, submissionDate: isoDate(0), grade: null, feedback: '', status: 'Pending' },
                { id: 7, studentId: 7, assignmentId: 4, submissionDate: isoDate(-1), grade: 92, feedback: 'Great experimental design.', status: 'Graded' }
            ],
            students: [
                { id: 1, userId: 2, studentId: 'S001', courseId: 1, grade: 'A', attendance: '95%', status: 'Enrolled' },
                { id: 2, userId: 5, studentId: 'S002', courseId: 1, grade: 'B+', attendance: '90%', status: 'Enrolled' },
                { id: 3, userId: 2, studentId: 'S001', courseId: 2, grade: 'A-', attendance: '92%', status: 'Enrolled' },
                { id: 4, userId: 7, studentId: 'S003', courseId: 1, grade: 'A-', attendance: '88%', status: 'Enrolled' },
                { id: 5, userId: 8, studentId: 'S004', courseId: 3, grade: 'B', attendance: '85%', status: 'Enrolled' },
                { id: 6, userId: 5, studentId: 'S002', courseId: 4, grade: 'B+', attendance: '93%', status: 'Enrolled' },
                { id: 7, userId: 7, studentId: 'S003', courseId: 5, grade: 'A', attendance: '96%', status: 'Enrolled' }
            ],
            resources: [
                { id: 1, title: 'Lecture 1 Slides', type: 'PDF', courseId: 1, uploadDate: isoDate(-114), size: '2.5 MB', downloads: 120 },
                { id: 2, title: 'Tutorial Video', type: 'Video', courseId: 1, uploadDate: isoDate(-110), size: '45 MB', downloads: 85 },
                { id: 3, title: 'Practice Problems', type: 'PDF', courseId: 2, uploadDate: isoDate(-105), size: '1.2 MB', downloads: 95 },
                { id: 4, title: 'Lab Manual', type: 'PDF', courseId: 3, uploadDate: isoDate(-112), size: '5.8 MB', downloads: 110 },
                { id: 5, title: 'Reference Links', type: 'Link', courseId: 1, uploadDate: isoDate(-107), size: '1 KB', downloads: 75 },
                { id: 6, title: 'Code Examples', type: 'PDF', courseId: 4, uploadDate: isoDate(-103), size: '3.2 MB', downloads: 88 },
                { id: 7, title: 'Lecture Recording', type: 'Video', courseId: 2, uploadDate: isoDate(-100), size: '120 MB', downloads: 65 }
            ],
            departments: [
                { id: 1, name: 'Computer Science', head: 'Dr. Professor', facultyCount: 15, studentCount: 250, budget: '$500,000', status: 'Active' },
                { id: 2, name: 'Mathematics', head: 'Dr. Williams', facultyCount: 12, studentCount: 200, budget: '$400,000', status: 'Active' },
                { id: 3, name: 'Physics', head: 'Dr. Brown', facultyCount: 10, studentCount: 180, budget: '$450,000', status: 'Active' },
                { id: 4, name: 'Engineering', head: 'Dr. Taylor', facultyCount: 18, studentCount: 300, budget: '$600,000', status: 'Active' },
                { id: 5, name: 'Business', head: 'Dr. Davis', facultyCount: 14, studentCount: 220, budget: '$380,000', status: 'Active' }
            ],
            financial: [
                { id: 1, period: 'Q1 2024', revenue: '$1,200,000', expenses: '$850,000', budget: '$1,000,000', category: 'Tuition', variance: '+20%' },
                { id: 2, period: 'Q2 2024', revenue: '$1,350,000', expenses: '$920,000', budget: '$1,100,000', category: 'Tuition', variance: '+23%' },
                { id: 3, period: 'Q3 2024', revenue: '$980,000', expenses: '$780,000', budget: '$900,000', category: 'Research', variance: '+9%' },
                { id: 4, period: 'Q4 2024', revenue: '$1,180,000', expenses: '$890,000', budget: '$1,050,000', category: 'Tuition', variance: '+12%' },
                { id: 5, period: 'Q1 2024', revenue: '$450,000', expenses: '$380,000', budget: '$400,000', category: 'Facilities', variance: '+13%' },
                { id: 6, period: 'Q2 2024', revenue: '$520,000', expenses: '$410,000', budget: '$450,000', category: 'Facilities', variance: '+16%' }
            ],
            analytics: [
                { id: 1, department: 'Computer Science', averageGPA: 3.4, graduationRate: '92%', enrollment: 250, trend: '+5%' },
                { id: 2, department: 'Mathematics', averageGPA: 3.2, graduationRate: '88%', enrollment: 200, trend: '+3%' },
                { id: 3, department: 'Physics', averageGPA: 3.3, graduationRate: '90%', enrollment: 180, trend: '+2%' },
                { id: 4, department: 'Engineering', averageGPA: 3.5, graduationRate: '94%', enrollment: 300, trend: '+8%' },
                { id: 5, department: 'Business', averageGPA: 3.1, graduationRate: '85%', enrollment: 220, trend: '+4%' }
            ],
            logs: [
                { id: 1, timestamp: `${isoDate(-1)} 10:30:15`, user: 'admin@app.com', action: 'Login', entity: 'System' },
                { id: 2, timestamp: `${isoDate(-1)} 10:35:22`, user: 'prof@app.com', action: 'Create', entity: 'Assignment' },
                { id: 3, timestamp: `${isoDate(-1)} 11:00:45`, user: 'user@app.com', action: 'Submit', entity: 'Assignment' },
                { id: 4, timestamp: `${isoDate(-1)} 11:15:30`, user: 'admin@app.com', action: 'Create', entity: 'User' },
                { id: 5, timestamp: `${isoDate(-1)} 11:30:18`, user: 'prof@app.com', action: 'Update', entity: 'Course' },
                { id: 6, timestamp: `${isoDate(-1)} 12:00:55`, user: 'sarah.j@app.com', action: 'Login', entity: 'System' },
                { id: 7, timestamp: `${isoDate(-1)} 12:45:10`, user: 'admin@app.com', action: 'Delete', entity: 'User' },
                { id: 8, timestamp: `${isoDate(-1)} 13:20:33`, user: 'prof@app.com', action: 'Create', entity: 'Assignment' },
                { id: 9, timestamp: `${isoDate(-1)} 14:10:28`, user: 'mike.c@app.com', action: 'Submit', entity: 'Assignment' },
                { id: 10, timestamp: `${isoDate(-1)} 15:05:40`, user: 'dir@app.com', action: 'Login', entity: 'System' }
            ]
        };
        this.save(initialData);
    }

    getAll(entity) {
        const data = this.load();
        return data[entity] || [];
    }

    getById(entity, id) {
        const items = this.getAll(entity);
        return items.find(item => item.id == id);
    }

    create(entity, values) {
        const data = this.load();
        const items = data[entity] || (data[entity] = []);
        const id = items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
        const item = { ...values, id };
        items.push(item);
        this.save(data);
        this.log('Create', entity);
        return item;
    }

    update(entity, id, updates) {
        const data = this.load();
        const item = (data[entity] || []).find((i) => String(i.id) === String(id));
        if (!item) return null;
        Object.assign(item, updates, { id: item.id });
        this.save(data);
        this.log('Update', entity);
        return item;
    }

    /** Delete an item together with the records that only make sense with it. */
    delete(entity, id) {
        const data = this.load();
        const remove = (name, matches) => {
            const removed = (data[name] || []).filter(matches);
            data[name] = (data[name] || []).filter((item) => !removed.includes(item));
            return removed;
        };
        const removed = remove(entity, (item) => String(item.id) === String(id));
        if (!removed.length) return false;

        const assignmentIds = entity === 'assignments' ? removed.map((a) => a.id) : [];
        if (entity === 'coursesManage') {
            const sameCourse = (item) => String(item.courseId) === String(id);
            assignmentIds.push(...remove('assignments', sameCourse).map((a) => a.id));
            remove('resources', sameCourse);
            remove('students', sameCourse);
        }
        if (entity === 'users') {
            remove('students', (item) => String(item.userId) === String(id));
            remove('submissions', (item) => String(item.studentId) === String(id));
        }
        remove('submissions', (item) => assignmentIds.includes(item.assignmentId));

        this.save(data);
        this.log('Delete', entity);
        return true;
    }

    /** Add an entry to the activity log shown on the Logs page. */
    log(action, entity) {
        const names = {
            users: 'User', coursesManage: 'Course', assignments: 'Assignment', submissions: 'Assignment',
            resources: 'Resource', students: 'Enrollment', quizResults: 'Quiz',
        };
        const data = this.load();
        const userId = localStorage.getItem('unimaster_session');
        const user = data.users.find((u) => String(u.id) === userId);
        const id = data.logs.reduce((max, entry) => Math.max(max, entry.id), 0) + 1;
        data.logs.push({
            id,
            timestamp: `${isoDate()} ${new Date().toTimeString().slice(0, 8)}`,
            user: user ? user.email : 'guest',
            action,
            entity: names[entity] || entity,
        });
        data.logs = data.logs.slice(-500);
        this.save(data);
    }

    // ── Joined views, so names are never stored twice ──────────────────────

    getCourses(professorId = null) {
        const courses = this.getAll('coursesManage');
        return professorId === null ? courses : courses.filter((c) => c.professorId === professorId);
    }

    getAssignments() {
        const submissions = this.getAll('submissions');
        return this.getAll('assignments').map((a) => ({
            ...a,
            courseName: this.courseCode(a.courseId),
            submissions: submissions.filter((s) => s.assignmentId === a.id).length,
        }));
    }

    getResources() {
        return this.getAll('resources').map((r) => ({ ...r, courseName: this.courseCode(r.courseId) }));
    }

    getEnrollments() {
        return this.getAll('students').map((e) => {
            const user = this.getById('users', e.userId);
            return { ...e, name: user?.name, email: user?.email, courseName: this.courseCode(e.courseId) };
        });
    }

    getSubmissions() {
        return this.getAll('submissions').map((s) => {
            const assignment = this.getById('assignments', s.assignmentId);
            return {
                ...s,
                studentName: this.getById('users', s.studentId)?.name,
                assignmentTitle: assignment?.title,
                courseId: assignment?.courseId,
                maxPoints: assignment?.maxPoints,
            };
        });
    }

    courseCode(id) {
        return this.getById('coursesManage', id)?.code;
    }

    // Helper methods
    load() {
        return JSON.parse(localStorage.getItem(this.STORAGE_KEY) || '{}');
    }

    save(data) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    }
}
