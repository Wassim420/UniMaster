/**
 * DataManager.js
 * Handles all data persistence (LocalStorage) and Entity CRUD operations.
 */
class DataManager {
    constructor() {
        this.STORAGE_KEY = 'unimaster_db_v1';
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
                { id: 1, name: 'Admin User', email: 'admin@app.com', password: 'admin123', role: 'Admin', status: 'Active', registrationDate: '2024-01-15' },
                { id: 2, name: 'John Student', email: 'user@app.com', password: 'user123', role: 'Student', status: 'Active', registrationDate: '2024-02-01' },
                { id: 3, name: 'Dr. Professor', email: 'prof@app.com', password: 'prof123', role: 'Professor', status: 'Active', registrationDate: '2024-01-10' },
                { id: 4, name: 'Director Smith', email: 'dir@app.com', password: 'dir123', role: 'Direction', status: 'Active', registrationDate: '2024-01-05' },
                { id: 5, name: 'Sarah Johnson', email: 'sarah.j@app.com', password: 'user123', role: 'Student', status: 'Active', registrationDate: '2024-02-15' },
                { id: 6, name: 'Dr. Williams', email: 'williams@app.com', password: 'prof123', role: 'Professor', status: 'Active', registrationDate: '2024-01-20' },
                { id: 7, name: 'Mike Chen', email: 'mike.c@app.com', password: 'user123', role: 'Student', status: 'Active', registrationDate: '2024-02-20' },
                { id: 8, name: 'Emily Brown', email: 'emily.b@app.com', password: 'user123', role: 'Student', status: 'Active', registrationDate: '2024-02-25' },
                { id: 9, name: 'Dr. Taylor', email: 'taylor@app.com', password: 'prof123', role: 'Professor', status: 'Active', registrationDate: '2024-01-25' },
                { id: 10, name: 'Alex Turner', email: 'alex.t@app.com', password: 'user123', role: 'Student', status: 'Inactive', registrationDate: '2024-03-01' }
            ],
            coursesManage: [
                { id: 1, code: 'CS101', name: 'Intro to Computer Science', credits: 3, semester: 'Fall 2024', department: 'Computer Science', professorId: 3, capacity: 30, enrolled: 25, status: 'Active' },
                { id: 2, code: 'MATH201', name: 'Advanced Mathematics', credits: 4, semester: 'Fall 2024', department: 'Mathematics', professorId: 3, capacity: 25, enrolled: 20, status: 'Active' },
                { id: 3, code: 'PHY101', name: 'Physics I', credits: 3, semester: 'Fall 2024', department: 'Physics', professorId: 6, capacity: 30, enrolled: 28, status: 'Active' },
                { id: 4, code: 'CS201', name: 'Data Structures', credits: 4, semester: 'Fall 2024', department: 'Computer Science', professorId: 3, capacity: 25, enrolled: 22, status: 'Active' },
                { id: 5, code: 'MATH101', name: 'Calculus I', credits: 4, semester: 'Fall 2024', department: 'Mathematics', professorId: 9, capacity: 35, enrolled: 30, status: 'Active' },
                { id: 6, code: 'PHY201', name: 'Quantum Physics', credits: 4, semester: 'Fall 2024', department: 'Physics', professorId: 6, capacity: 20, enrolled: 15, status: 'Active' },
                { id: 7, code: 'CS301', name: 'Algorithms', credits: 3, semester: 'Spring 2025', department: 'Computer Science', professorId: 3, capacity: 25, enrolled: 0, status: 'Inactive' }
            ],
            assignments: [
                { id: 1, title: 'Midterm Project', courseId: 1, courseName: 'CS101', dueDate: '2024-12-30', maxPoints: 100, description: 'Build a web application', status: 'Active', submissions: 15 },
                { id: 2, title: 'Lab Report 1', courseId: 1, courseName: 'CS101', dueDate: '2024-12-25', maxPoints: 50, description: 'Complete lab exercises', status: 'Active', submissions: 20 },
                { id: 3, title: 'Problem Set 3', courseId: 2, courseName: 'MATH201', dueDate: '2024-12-28', maxPoints: 100, description: 'Solve calculus problems', status: 'Active', submissions: 18 },
                { id: 4, title: 'Physics Experiment', courseId: 3, courseName: 'PHY101', dueDate: '2024-12-27', maxPoints: 75, description: 'Lab experiment report', status: 'Active', submissions: 25 },
                { id: 5, title: 'Binary Trees', courseId: 4, courseName: 'CS201', dueDate: '2024-12-29', maxPoints: 100, description: 'Implement binary search tree', status: 'Active', submissions: 18 },
                { id: 6, title: 'Derivatives Quiz', courseId: 5, courseName: 'MATH101', dueDate: '2024-12-26', maxPoints: 50, description: 'Online quiz on derivatives', status: 'Active', submissions: 28 },
                { id: 7, title: 'Final Project', courseId: 1, courseName: 'CS101', dueDate: '2025-01-15', maxPoints: 200, description: 'Comprehensive final project', status: 'Active', submissions: 0 }
            ],
            submissions: [
                { id: 1, studentId: 2, studentName: 'John Student', assignmentId: 1, assignmentTitle: 'Midterm Project', submissionDate: '2024-12-20', grade: 85, feedback: 'Good work! Well structured code.', status: 'Graded' },
                { id: 2, studentId: 5, studentName: 'Sarah Johnson', assignmentId: 1, assignmentTitle: 'Midterm Project', submissionDate: '2024-12-21', grade: null, feedback: '', status: 'Pending' },
                { id: 3, studentId: 2, studentName: 'John Student', assignmentId: 2, assignmentTitle: 'Lab Report 1', submissionDate: '2024-12-22', grade: 95, feedback: 'Excellent work!', status: 'Graded' },
                { id: 4, studentId: 7, studentName: 'Mike Chen', assignmentId: 1, assignmentTitle: 'Midterm Project', submissionDate: '2024-12-19', grade: 90, feedback: 'Very good implementation.', status: 'Graded' },
                { id: 5, studentId: 8, studentName: 'Emily Brown', assignmentId: 2, assignmentTitle: 'Lab Report 1', submissionDate: '2024-12-23', grade: 88, feedback: 'Well done.', status: 'Graded' },
                { id: 6, studentId: 5, studentName: 'Sarah Johnson', assignmentId: 3, assignmentTitle: 'Problem Set 3', submissionDate: '2024-12-24', grade: null, feedback: '', status: 'Pending' },
                { id: 7, studentId: 7, studentName: 'Mike Chen', assignmentId: 4, assignmentTitle: 'Physics Experiment', submissionDate: '2024-12-23', grade: 92, feedback: 'Great experimental design.', status: 'Graded' }
            ],
            students: [
                { id: 2, name: 'John Student', email: 'user@app.com', studentId: 'S001', courseId: 1, courseName: 'CS101', grade: 'A', attendance: '95%', status: 'Enrolled' },
                { id: 5, name: 'Sarah Johnson', email: 'sarah.j@app.com', studentId: 'S002', courseId: 1, courseName: 'CS101', grade: 'B+', attendance: '90%', status: 'Enrolled' },
                { id: 2, name: 'John Student', email: 'user@app.com', studentId: 'S001', courseId: 2, courseName: 'MATH201', grade: 'A-', attendance: '92%', status: 'Enrolled' },
                { id: 7, name: 'Mike Chen', email: 'mike.c@app.com', studentId: 'S003', courseId: 1, courseName: 'CS101', grade: 'A-', attendance: '88%', status: 'Enrolled' },
                { id: 8, name: 'Emily Brown', email: 'emily.b@app.com', studentId: 'S004', courseId: 3, courseName: 'PHY101', grade: 'B', attendance: '85%', status: 'Enrolled' },
                { id: 5, name: 'Sarah Johnson', email: 'sarah.j@app.com', studentId: 'S002', courseId: 4, courseName: 'CS201', grade: 'B+', attendance: '93%', status: 'Enrolled' },
                { id: 7, name: 'Mike Chen', email: 'mike.c@app.com', studentId: 'S003', courseId: 5, courseName: 'MATH101', grade: 'A', attendance: '96%', status: 'Enrolled' }
            ],
            resources: [
                { id: 1, title: 'Lecture 1 Slides', type: 'PDF', courseId: 1, courseName: 'CS101', uploadDate: '2024-09-01', size: '2.5 MB', downloads: 120 },
                { id: 2, title: 'Tutorial Video', type: 'Video', courseId: 1, courseName: 'CS101', uploadDate: '2024-09-05', size: '45 MB', downloads: 85 },
                { id: 3, title: 'Practice Problems', type: 'PDF', courseId: 2, courseName: 'MATH201', uploadDate: '2024-09-10', size: '1.2 MB', downloads: 95 },
                { id: 4, title: 'Lab Manual', type: 'PDF', courseId: 3, courseName: 'PHY101', uploadDate: '2024-09-03', size: '5.8 MB', downloads: 110 },
                { id: 5, title: 'Reference Links', type: 'Link', courseId: 1, courseName: 'CS101', uploadDate: '2024-09-08', size: '1 KB', downloads: 75 },
                { id: 6, title: 'Code Examples', type: 'PDF', courseId: 4, courseName: 'CS201', uploadDate: '2024-09-12', size: '3.2 MB', downloads: 88 },
                { id: 7, title: 'Lecture Recording', type: 'Video', courseId: 2, courseName: 'MATH201', uploadDate: '2024-09-15', size: '120 MB', downloads: 65 }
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
            programs: [
                { id: 1, name: 'Bachelor of Computer Science', department: 'Computer Science', duration: '4 years', degreeType: 'Bachelor', creditsRequired: 120, status: 'Active' },
                { id: 2, name: 'Bachelor of Mathematics', department: 'Mathematics', duration: '4 years', degreeType: 'Bachelor', creditsRequired: 120, status: 'Active' },
                { id: 3, name: 'Master of Physics', department: 'Physics', duration: '2 years', degreeType: 'Master', creditsRequired: 60, status: 'Active' },
                { id: 4, name: 'Bachelor of Engineering', department: 'Engineering', duration: '4 years', degreeType: 'Bachelor', creditsRequired: 128, status: 'Active' },
                { id: 5, name: 'MBA', department: 'Business', duration: '2 years', degreeType: 'Master', creditsRequired: 48, status: 'Active' },
                { id: 6, name: 'PhD in Computer Science', department: 'Computer Science', duration: '4 years', degreeType: 'Doctorate', creditsRequired: 90, status: 'Active' }
            ],
            logs: [
                { id: 1, timestamp: '2024-12-24 10:30:15', user: 'admin@app.com', action: 'Login', entity: 'System', ipAddress: '192.168.1.1' },
                { id: 2, timestamp: '2024-12-24 10:35:22', user: 'prof@app.com', action: 'Create', entity: 'Assignment', ipAddress: '192.168.1.5' },
                { id: 3, timestamp: '2024-12-24 11:00:45', user: 'user@app.com', action: 'Submit', entity: 'Assignment', ipAddress: '192.168.1.10' },
                { id: 4, timestamp: '2024-12-24 11:15:30', user: 'admin@app.com', action: 'Create', entity: 'User', ipAddress: '192.168.1.1' },
                { id: 5, timestamp: '2024-12-24 11:30:18', user: 'prof@app.com', action: 'Update', entity: 'Course', ipAddress: '192.168.1.5' },
                { id: 6, timestamp: '2024-12-24 12:00:55', user: 'sarah.j@app.com', action: 'Login', entity: 'System', ipAddress: '192.168.1.12' },
                { id: 7, timestamp: '2024-12-24 12:45:10', user: 'admin@app.com', action: 'Delete', entity: 'User', ipAddress: '192.168.1.1' },
                { id: 8, timestamp: '2024-12-24 13:20:33', user: 'prof@app.com', action: 'Create', entity: 'Assignment', ipAddress: '192.168.1.5' },
                { id: 9, timestamp: '2024-12-24 14:10:28', user: 'mike.c@app.com', action: 'Submit', entity: 'Assignment', ipAddress: '192.168.1.15' },
                { id: 10, timestamp: '2024-12-24 15:05:40', user: 'dir@app.com', action: 'Login', entity: 'System', ipAddress: '192.168.1.20' }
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

    create(entity, item) {
        const data = this.load();
        if (!data[entity]) data[entity] = [];
        
        item.id = Date.now(); // Simple ID generation
        item.createdAt = new Date().toISOString();
        
        data[entity].push(item);
        this.save(data);
        return item;
    }

    update(entity, id, updates) {
        const data = this.load();
        if (!data[entity]) return null;

        const index = data[entity].findIndex(item => item.id == id);
        if (index === -1) return null;

        data[entity][index] = { ...data[entity][index], ...updates };
        this.save(data);
        return data[entity][index];
    }

    delete(entity, id) {
        const data = this.load();
        if (!data[entity]) return false;

        const initialLength = data[entity].length;
        data[entity] = data[entity].filter(item => item.id != id);
        this.save(data);
        
        return data[entity].length < initialLength;
    }

    // Helper methods
    load() {
        return JSON.parse(localStorage.getItem(this.STORAGE_KEY) || '{}');
    }

    save(data) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    }
}
