/**
 * TablePage.js
 * Shared behaviour for the management pages: a searchable, filterable, paged
 * table with optional create, edit, view, delete and CSV export.
 *
 * Options:
 *   entity     collection name in DataManager
 *   columns    [{ key, label, i18n, badge }]
 *   rows       () => items to list
 *   filters    { selectId: field to match }
 *   actions    row buttons: 'view', 'edit', 'delete', or { name, label, i18n, run }
 *   toRecord   (form values, existing item) => record to save, or a string error
 *   canDelete  (item) => true, or a string explaining why not
 *   pageSize   rows per page (default 10)
 */
const PAGE_SIZES = [10, 25, 50];
const BADGE_COLORS = {
    Active: 'bg-green-100 text-green-800', Graded: 'bg-green-100 text-green-800',
    Pending: 'bg-yellow-100 text-yellow-800', Student: 'bg-blue-100 text-blue-800',
    Professor: 'bg-purple-100 text-purple-800', Admin: 'bg-red-100 text-red-800',
    Direction: 'bg-orange-100 text-orange-800', Create: 'bg-green-100 text-green-800',
    Update: 'bg-blue-100 text-blue-800', Delete: 'bg-red-100 text-red-800',
};
const ACTION_STYLES = {
    view: 'text-blue-600 dark:text-blue-400', edit: 'text-blue-600 dark:text-blue-400',
    delete: 'text-red-600 dark:text-red-400',
};

class TablePage {
    constructor(options) {
        this.options = { actions: [], filters: {}, pageSize: 10, ...options };
        this.pageSize = this.options.pageSize;
        this.page = 1;
        this.selected = null;
        this.bind();
        this.render();
    }

    bind() {
        const redraw = () => { this.page = 1; this.render(); };
        document.getElementById('searchInput').addEventListener('input', redraw);
        Object.keys(this.options.filters).forEach((id) => {
            document.getElementById(id).addEventListener('change', redraw);
        });
        document.getElementById('crudForm')?.addEventListener('submit', (e) => this.save(e));
        document.addEventListener('click', (e) => {
            const button = e.target.closest('[data-action]');
            if (button) this.handle(button.dataset.action, button.dataset.value);
        });
        document.getElementById('paginationContainer').addEventListener('change', (e) => {
            this.pageSize = Number(e.target.value);
            redraw();
        });
        window.addEventListener('languageChanged', () => this.render());
    }

    handle(action, value) {
        const builtIn = {
            create: () => this.openForm(null),
            edit: () => this.openForm(this.find(value)),
            view: () => this.openDetails(this.find(value)),
            delete: () => this.confirmDelete(this.find(value)),
            'confirm-delete': () => this.remove(),
            export: () => this.export(),
            page: () => { this.page = Number(value); this.render(); },
            close: () => this.closeModals(),
        };
        const custom = this.options.actions.find((a) => a.name === action);
        if (custom) custom.run(this.find(value));
        else builtIn[action]?.();
    }

    find(id) {
        return this.options.rows().find((item) => String(item.id) === String(id));
    }

    /** Rows matching the search and filters. Only visible columns are searched. */
    filtered() {
        const term = document.getElementById('searchInput').value.trim().toLowerCase();
        const filters = Object.entries(this.options.filters)
            .map(([id, key]) => [key, document.getElementById(id).value])
            .filter(([, value]) => value);
        return this.options.rows().filter((item) => (
            filters.every(([key, value]) => String(item[key]) === value)
            && (!term || this.options.columns.some(
                ({ key }) => String(item[key] ?? '').toLowerCase().includes(term),
            ))
        ));
    }

    cell(item, column) {
        const value = item[column.key];
        if (value === null || value === undefined || value === '') return '-';
        if (!column.badge) return escapeHtml(value);
        const color = BADGE_COLORS[value] || 'bg-gray-100 text-gray-800';
        return `<span class="px-2 py-1 text-xs font-semibold rounded-full ${color}">${escapeHtml(value)}</span>`;
    }

    render() {
        const { columns, actions } = this.options;
        const items = this.filtered();
        const pages = Math.max(Math.ceil(items.length / this.pageSize), 1);
        this.page = Math.min(this.page, pages);
        const start = (this.page - 1) * this.pageSize;
        const visible = items.slice(start, start + this.pageSize);

        const buttons = (item) => actions.map((action) => {
            const { name, label, i18n } = typeof action === 'string'
                ? { name: action, label: action[0].toUpperCase() + action.slice(1), i18n: action }
                : { ...action, label: action.label(item), i18n: action.i18n(item) };
            return `<button data-action="${name}" data-value="${escapeHtml(item.id)}" data-i18n="${i18n}"
                class="${ACTION_STYLES[name] || ACTION_STYLES.view} hover:underline mx-1">${label}</button>`;
        }).join('');

        document.getElementById('tableContainer').innerHTML = `
            <table class="min-w-full">
                <thead class="bg-gradient-to-r from-blue-600 to-purple-600 text-white"><tr>
                    ${columns.map((c) => `<th class="px-6 py-3 text-start text-xs font-semibold uppercase" data-i18n="${c.i18n}">${c.label}</th>`).join('')}
                    ${actions.length ? '<th class="px-6 py-3 text-center text-xs font-semibold uppercase" data-i18n="actions">Actions</th>' : ''}
                </tr></thead>
                <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
                    ${visible.map((item) => `
                        <tr class="hover:bg-blue-50 dark:hover:bg-blue-900/20 text-gray-900 dark:text-gray-100">
                            ${columns.map((c) => `<td class="px-6 py-4 text-sm">${this.cell(item, c)}</td>`).join('')}
                            ${actions.length ? `<td class="px-6 py-4 text-sm text-center whitespace-nowrap">${buttons(item)}</td>` : ''}
                        </tr>`).join('') || `
                        <tr><td colspan="${columns.length + 1}" data-i18n="no_results"
                            class="px-6 py-8 text-center text-gray-500 dark:text-gray-400">No results found</td></tr>`}
                </tbody>
            </table>`;
        this.renderPagination(items.length, start, visible.length, pages);
        langManager.translatePage();
    }

    renderPagination(total, start, shown, pages) {
        const first = Math.max(1, Math.min(this.page - 2, pages - 4));
        const numbers = Array.from({ length: Math.min(pages, 5) }, (_, i) => first + i);
        const sizes = [...new Set([...PAGE_SIZES, this.options.pageSize])];
        document.getElementById('paginationContainer').innerHTML = `
            <div class="px-6 py-4 flex flex-wrap gap-4 justify-between items-center border-t dark:border-gray-700">
                <div id="table-summary" class="text-sm text-gray-700 dark:text-gray-400">
                    ${shown ? `${start + 1}–${start + shown}` : 0} / ${total}</div>
                <div class="flex gap-2">
                    <select aria-label="Rows per page" class="px-2 py-1 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                        ${sizes.map((n) => `<option ${n === this.pageSize ? 'selected' : ''}>${n}</option>`).join('')}
                    </select>
                    ${numbers.map((n) => `<button data-action="page" data-value="${n}" class="px-3 py-1 rounded ${
                        n === this.page ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300'}">${n}</button>`).join('')}
                </div>
            </div>`;
    }

    openForm(item) {
        this.selected = item;
        const form = document.getElementById('crudForm');
        form.reset();
        if (item) {
            Object.entries(item).forEach(([key, value]) => {
                const field = form.elements.namedItem(key);
                if (field) field.value = value ?? '';
            });
        }
        const title = document.getElementById('modalTitle');
        title.textContent = langManager.t(
            item ? title.dataset.edit : title.dataset.create,
            item ? 'Edit' : 'Create',
        );
        this.showModal('crudModal');
    }

    save(event) {
        event.preventDefault();
        const values = Object.fromEntries(new FormData(event.target));
        const record = this.options.toRecord ? this.options.toRecord(values, this.selected) : values;
        if (typeof record === 'string') {
            showNotification(record, 'error');
            return;
        }
        if (this.selected) dataManager.update(this.options.entity, this.selected.id, record);
        else dataManager.create(this.options.entity, record);
        this.closeModals();
        this.render();
    }

    openDetails(item) {
        const fields = this.options.details || this.options.columns;
        document.getElementById('detailsContent').innerHTML = `<dl class="space-y-3 dark:text-gray-200">
            ${fields.map((f) => `<div><dt class="inline font-semibold" data-i18n="${f.i18n}">${f.label}</dt>:
                <dd class="inline">${escapeHtml(item[f.key] ?? '-')}</dd></div>`).join('')}</dl>`;
        langManager.translatePage();
        this.showModal('viewModal');
    }

    confirmDelete(item) {
        const allowed = this.options.canDelete ? this.options.canDelete(item) : true;
        if (allowed !== true) {
            showNotification(allowed, 'error');
            return;
        }
        this.selected = item;
        this.showModal('deleteModal');
    }

    remove() {
        dataManager.delete(this.options.entity, this.selected.id);
        this.closeModals();
        this.render();
    }

    export() {
        const { columns, entity } = this.options;
        downloadCSV(`${entity}.csv`, columns.map((c) => c.label),
            this.filtered().map((item) => columns.map((c) => item[c.key])));
    }

    showModal(id) {
        document.getElementById(id).classList.remove('hidden');
    }

    closeModals() {
        document.querySelectorAll('[data-modal]').forEach((el) => el.classList.add('hidden'));
    }
}

/** Fill a select with courses, keeping its first option when it is a filter. */
function fillCourseSelect(id, courses, isFilter) {
    const options = courses.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(isFilter ? c.code : `${c.code} - ${c.name}`)}</option>`);
    const select = document.getElementById(id);
    select.innerHTML = (isFilter ? select.options[0].outerHTML : '') + options.join('');
}
