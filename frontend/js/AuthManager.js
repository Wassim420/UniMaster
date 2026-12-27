/**
 * AuthManager.js
 * Handles sign-in, registration, the current session and page access by role.
 *
 * This is a browser-only demo: accounts live in localStorage, so these checks
 * guide the interface and are not real security.
 */
const ALL_ROLES = ['Student', 'Professor', 'Admin', 'Direction'];

// Every page, who can open it and where it appears in the menu
const PAGES = [
    { file: 'dashboard.html', key: 'dashboard', label: 'Dashboard', roles: ALL_ROLES },
    { file: 'courses.html', key: 'courses', label: 'Courses', roles: ['Student'] },
    { file: 'quiz.html', key: 'quiz', label: 'Quiz', roles: ['Student'] },
    { file: 'profile.html', key: 'profile', label: 'Profile', roles: ['Student'] },
    { file: 'users.html', key: 'users', label: 'Users', roles: ['Admin', 'Direction'] },
    { file: 'courses-manage.html', key: 'courses', label: 'Courses', roles: ['Professor'] },
    { file: 'assignments.html', key: 'assignments', label: 'Assignments', roles: ['Professor'] },
    { file: 'submissions.html', key: 'submissions', label: 'Submissions', roles: ['Professor'] },
    { file: 'students.html', key: 'students', label: 'Students', roles: ['Professor'] },
    { file: 'resources.html', key: 'resources', label: 'Resources', roles: ['Professor'] },
    { file: 'courses-admin.html', key: 'courses', label: 'Courses', roles: ['Admin'] },
    { file: 'assignments-admin.html', key: 'assignments', label: 'Assignments', roles: ['Admin'] },
    { file: 'resources-admin.html', key: 'resources', label: 'Resources', roles: ['Admin'] },
    { file: 'logs.html', key: 'logs', label: 'Logs', roles: ['Admin'] },
];

// Admin and Direction accounts can only be created by an administrator
const SELF_REGISTER_ROLES = ['Student', 'Professor'];

class AuthManager {
    constructor(dataManager) {
        this.dataManager = dataManager;
    }

    /** The account behind the session, read fresh so role and status changes apply at once. */
    getCurrentUser() {
        const id = localStorage.getItem('unimaster_session');
        const user = id && this.dataManager.getById('users', id);
        return user && user.status === 'Active' ? user : null;
    }

    isAuthenticated() {
        return this.getCurrentUser() !== null;
    }

    login(email, password) {
        const user = this.findByEmail(email);
        if (!user || user.password !== password) {
            return { success: false, message: 'Invalid email or password.' };
        }
        if (user.status !== 'Active') {
            return { success: false, message: 'This account is inactive.' };
        }
        localStorage.setItem('unimaster_session', user.id);
        this.dataManager.log('Login', 'System');
        return { success: true, user };
    }

    register({ name, email, password, role }) {
        if (!SELF_REGISTER_ROLES.includes(role)) {
            return { success: false, message: `${role} accounts are created by an administrator.` };
        }
        if (this.findByEmail(email)) {
            return { success: false, message: 'An account with this email already exists.' };
        }
        this.dataManager.create('users', {
            name, email: email.trim(), password, role, status: 'Active', registrationDate: isoDate(),
        });
        return this.login(email, password);
    }

    findByEmail(email) {
        const wanted = email.trim().toLowerCase();
        return this.dataManager.getAll('users').find((u) => u.email.toLowerCase() === wanted);
    }

    logout() {
        localStorage.removeItem('unimaster_session');
        window.location.href = 'index.html';
    }

    static pagesFor(role) {
        return PAGES.filter((page) => page.roles.includes(role));
    }

    /** Send visitors away from pages they may not open. Returns the user when allowed. */
    requireAccess(file) {
        const user = this.getCurrentUser();
        if (!user) {
            window.location.replace('index.html');
            return null;
        }
        if (!AuthManager.pagesFor(user.role).some((page) => page.file === file)) {
            window.location.replace('dashboard.html');
            return null;
        }
        return user;
    }
}
