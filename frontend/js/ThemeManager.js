/**
 * ThemeManager.js
 * Handles Dark/Light mode switching and persistence.
 */
class ThemeManager {
    constructor() {
        this.theme = localStorage.getItem('unimaster_theme') || this.getSystemTheme();
        this.applyTheme(this.theme);
    }

    getSystemTheme() {
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
        return 'light';
    }

    setTheme(theme) {
        this.theme = theme;
        localStorage.setItem('unimaster_theme', theme);
        this.applyTheme(theme);
    }

    toggleTheme() {
        const newTheme = this.theme === 'dark' ? 'light' : 'dark';
        this.setTheme(newTheme);
        return newTheme;
    }

    applyTheme(theme) {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }

        // Update toggle button icon if it exists
        const btn = document.getElementById('theme-toggle-btn');
        if (btn) {
            btn.innerHTML = theme === 'dark'
                ? '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>'
                : '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path></svg>';
        }
    }

    injectSettingsUI(containerId, langManager) {
        const container = document.getElementById(containerId);
        if (!container) return;

        // Language Selector
        const langSelect = document.createElement('select');
        langSelect.id = 'lang-selector';
        langSelect.setAttribute('aria-label', 'Language');
        langSelect.className = 'bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500 mr-2';

        const langs = [
            { code: 'en', flag: '🇺🇸', label: 'EN' },
            { code: 'fr', flag: '🇫🇷', label: 'FR' },
            { code: 'ar', flag: '🇦🇪', label: 'AR' }
        ];

        langs.forEach(lang => {
            const option = document.createElement('option');
            option.value = lang.code;
            option.textContent = `${lang.flag} ${lang.label}`;
            if (lang.code === langManager.currentLang) option.selected = true;
            langSelect.appendChild(option);
        });

        langSelect.addEventListener('change', (e) => {
            langManager.setLanguage(e.target.value);
        });

        // Theme Toggle
        const themeBtn = document.createElement('button');
        themeBtn.id = 'theme-toggle-btn';
        themeBtn.setAttribute('aria-label', 'Switch between light and dark');
        themeBtn.className = 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-gray-200 dark:focus:ring-gray-700 rounded-lg text-sm p-2.5';
        themeBtn.onclick = () => this.toggleTheme();

        // Wrapper
        const wrapper = document.createElement('div');
        wrapper.className = 'flex items-center';
        wrapper.appendChild(langSelect);
        wrapper.appendChild(themeBtn);

        container.appendChild(wrapper);

        // Call applyTheme again to set the icon immediately
        this.applyTheme(this.theme);
    }
}
