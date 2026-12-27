/**
 * app.js
 * Shared start-up for every page behind the login: session check, menu,
 * language and theme. Load it after the managers and before the page's script.
 */
// Some hosts serve /users instead of /users.html, so accept both
const currentPage = `${window.location.pathname.split('/').pop().replace(/\.html$/, '') || 'index'}.html`;
const dataManager = new DataManager();
const authManager = new AuthManager(dataManager);
const langManager = new LangManager();
const themeManager = new ThemeManager();
const currentUser = authManager.requireAccess(currentPage);

function renderNav(user) {
    const nav = document.getElementById('app-nav');
    const links = AuthManager.pagesFor(user.role).map((page) => {
        const active = page.file === currentPage;
        const color = active
            ? 'text-blue-600 dark:text-blue-400 font-semibold'
            : 'text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400';
        return `<a href="${page.file}" data-i18n="${page.key}" ${active ? 'aria-current="page"' : ''}
            class="block px-3 py-2 ${color}">${page.label}</a>`;
    }).join('');

    nav.className = 'bg-white/90 backdrop-blur-md shadow-lg fixed w-full top-0 z-40 dark:bg-gray-900/90 dark:border-b dark:border-gray-700';
    nav.innerHTML = `
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex flex-wrap justify-between items-center min-h-16 py-2">
                <a href="dashboard.html" class="text-2xl font-bold gradient-text font-display">UniMaster</a>
                <button id="menu-toggle" class="lg:hidden p-2 text-gray-800 dark:text-white"
                    aria-label="Menu" aria-expanded="false" aria-controls="menu">
                    <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                </button>
                <div id="menu" class="hidden w-full lg:flex lg:w-auto lg:items-center">
                    ${links}
                    <div class="flex items-center gap-2 px-3 py-2">
                        <div id="settings-container"></div>
                        <button id="logout-btn" data-i18n="logout"
                            class="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 px-4 py-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40">Logout</button>
                    </div>
                </div>
            </div>
        </div>`;

    document.getElementById('menu-toggle').addEventListener('click', (e) => {
        const hidden = document.getElementById('menu').classList.toggle('hidden');
        e.currentTarget.setAttribute('aria-expanded', String(!hidden));
    });
    document.getElementById('logout-btn').addEventListener('click', () => authManager.logout());
    themeManager.injectSettingsUI('settings-container', langManager);
}

/** Run a page's code only for a permitted user, then translate the result. */
function startPage(run) {
    if (!currentUser) return; // already being redirected
    renderNav(currentUser);
    run(currentUser);
    langManager.translatePage();
}
