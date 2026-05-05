/**
 * AuthManager.js
 * Handles Authentication, Session Management, and Role Access.
 */
class AuthManager {
    constructor(dataManager) {
        this.dataManager = dataManager;
        this.currentUser = JSON.parse(localStorage.getItem('unimaster_user'));
    }

    login(email, password) {
        const users = this.dataManager.getAll('users');
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            this.currentUser = user;
            localStorage.setItem('unimaster_user', JSON.stringify(user));
            // Keep the legacy key for backward compatibility with main.js logic if needed
            localStorage.setItem('unimaster-user-role', user.role);
            return { success: true, user };
        }
        return { success: false, message: 'Invalid credentials' };
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('unimaster_user');
        localStorage.removeItem('unimaster-user-role');
        window.location.href = 'index.html';
    }

    isAuthenticated() {
        return !!this.currentUser;
    }

    getCurrentUser() {
        return this.currentUser;
    }
}
