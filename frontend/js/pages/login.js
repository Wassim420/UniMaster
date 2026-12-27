const dataManager = new DataManager();
const authManager = new AuthManager(dataManager);
const langManager = new LangManager();
const themeManager = new ThemeManager();

const DEMO_ACCOUNTS = {
    Student: ['user@app.com', 'user123'],
    Professor: ['prof@app.com', 'prof123'],
    Admin: ['admin@app.com', 'admin123'],
    Direction: ['dir@app.com', 'dir123'],
};

const el = (id) => document.getElementById(id);
let selectedRole = 'Student';

if (authManager.isAuthenticated()) window.location.replace('dashboard.html');

function showError(message) {
    el('auth-error').textContent = message;
    el('auth-error').classList.toggle('hidden', !message);
}

function setText(id, key, fallback) {
    el(id).dataset.i18n = key;
    el(id).dataset.i18nDefault = fallback;
}

function setMode(mode) {
    const login = mode === 'login';
    showError('');
    el('login-form').classList.toggle('hidden', !login);
    el('signup-form').classList.toggle('hidden', login);
    el('demo-btn').classList.toggle('hidden', !login);
    setText('auth-title', login ? 'login' : 'create_account', login ? 'Login' : 'Create Account');
    setText('toggle-text', login ? 'dont_have_account' : 'already_have_account', '');
    setText('toggle-btn', login ? 'sign_up' : 'login', login ? 'Sign Up' : 'Login');
    langManager.translatePage();
}

function finish(result) {
    if (result.success) window.location.href = 'dashboard.html';
    else showError(result.message);
}

document.querySelectorAll('.role-card').forEach((card) => {
    card.addEventListener('click', () => {
        selectedRole = card.dataset.role;
        setText('selected-role-badge', selectedRole.toLowerCase(), selectedRole);
        el('toggle-row').classList.toggle('hidden', !SELF_REGISTER_ROLES.includes(selectedRole));
        el('role-selection').classList.add('hidden');
        el('auth-container').classList.remove('hidden');
        setMode('login');
        el('login-email').focus();
    });
});

el('back-btn').addEventListener('click', () => {
    el('auth-container').classList.add('hidden');
    el('role-selection').classList.remove('hidden');
});

el('toggle-btn').addEventListener('click', () => {
    setMode(el('login-form').classList.contains('hidden') ? 'login' : 'signup');
});

el('demo-btn').addEventListener('click', () => finish(authManager.login(...DEMO_ACCOUNTS[selectedRole])));

el('login-form').addEventListener('submit', (event) => {
    event.preventDefault();
    finish(authManager.login(el('login-email').value, el('login-password').value));
});

el('signup-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.target));
    if (values.password !== values.confirm) {
        showError('The two passwords do not match.');
        return;
    }
    finish(authManager.register({
        name: `${values.firstName.trim()} ${values.lastName.trim()}`,
        email: values.email,
        password: values.password,
        role: selectedRole,
    }));
});

themeManager.injectSettingsUI('settings-container', langManager);
langManager.translatePage();
