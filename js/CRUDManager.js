/**
 * CRUDManager.js
 * Generic CRUD helper for rendering tables, pagination, search, and modals
 */
class CRUDManager {
    constructor(entity, dataManager) {
        this.entity = entity;
        this.dataManager = dataManager;
        this.currentPage = 1;
        this.itemsPerPage = 10;
        this.searchTerm = '';
        this.sortColumn = null;
        this.sortDirection = 'asc';
        this.filters = {};
    }

    // Render table with data
    renderTable(containerId, columns, actions = ['view', 'edit', 'delete']) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const data = this.getFilteredData();
        const paginatedData = this.paginateData(data);

        let html = `
            <div class="overflow-x-auto">
                <table class="min-w-full bg-white rounded-lg overflow-hidden shadow-lg">
                    <thead class="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                        <tr>
                            ${columns.map(col => `
                                <th class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider cursor-pointer hover:bg-blue-700"
                                    onclick="window.crudManager.sort('${col.key}')">
                                    ${col.label}
                                    ${this.sortColumn === col.key ? (this.sortDirection === 'asc' ? '↑' : '↓') : ''}
                                </th>
                            `).join('')}
                            <th class="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-200">
                        ${paginatedData.length > 0 ? paginatedData.map((item, index) => `
                            <tr class="hover:bg-blue-50 transition-colors">
                                ${columns.map(col => `
                                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        ${this.formatCell(item[col.key], col.type)}
                                    </td>
                                `).join('')}
                                <td class="px-6 py-4 whitespace-nowrap text-sm text-center">
                                    <div class="flex justify-center gap-2">
                                        ${actions.includes('view') ? `
                                            <button onclick="window.crudManager.viewItem(${item.id})" 
                                                class="text-blue-600 hover:text-blue-900 font-medium">
                                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                                                </svg>
                                            </button>
                                        ` : ''}
                                        ${actions.includes('edit') ? `
                                            <button onclick="window.crudManager.editItem(${item.id})" 
                                                class="text-green-600 hover:text-green-900 font-medium">
                                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                                                </svg>
                                            </button>
                                        ` : ''}
                                        ${actions.includes('delete') ? `
                                            <button onclick="window.crudManager.deleteItem(${item.id})" 
                                                class="text-red-600 hover:text-red-900 font-medium">
                                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                                                </svg>
                                            </button>
                                        ` : ''}
                                    </div>
                                </td>
                            </tr>
                        `).join('') : `
                            <tr>
                                <td colspan="${columns.length + 1}" class="px-6 py-8 text-center text-gray-500">
                                    No data found
                                </td>
                            </tr>
                        `}
                    </tbody>
                </table>
            </div>
        `;

        container.innerHTML = html;
        this.renderPagination(data.length);
    }

    formatCell(value, type) {
        if (value === null || value === undefined) return '-';
        
        switch(type) {
            case 'date':
                return new Date(value).toLocaleDateString();
            case 'status':
                const statusColors = {
                    'Active': 'green',
                    'Inactive': 'gray',
                    'Pending': 'yellow',
                    'Completed': 'blue'
                };
                const color = statusColors[value] || 'gray';
                return `<span class="px-2 py-1 text-xs font-semibold rounded-full bg-${color}-100 text-${color}-800">${value}</span>`;
            case 'badge':
                return `<span class="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">${value}</span>`;
            default:
                return value;
        }
    }

    getFilteredData() {
        let data = this.dataManager.getAll(this.entity);

        // Apply search
        if (this.searchTerm) {
            data = data.filter(item => 
                Object.values(item).some(val => 
                    String(val).toLowerCase().includes(this.searchTerm.toLowerCase())
                )
            );
        }

        // Apply filters
        Object.keys(this.filters).forEach(key => {
            if (this.filters[key]) {
                data = data.filter(item => item[key] === this.filters[key]);
            }
        });

        // Apply sorting
        if (this.sortColumn) {
            data.sort((a, b) => {
                const aVal = a[this.sortColumn];
                const bVal = b[this.sortColumn];
                const comparison = aVal > bVal ? 1 : -1;
                return this.sortDirection === 'asc' ? comparison : -comparison;
            });
        }

        return data;
    }

    paginateData(data) {
        const start = (this.currentPage - 1) * this.itemsPerPage;
        const end = start + this.itemsPerPage;
        return data.slice(start, end);
    }

    renderPagination(totalItems) {
        const totalPages = Math.ceil(totalItems / this.itemsPerPage);
        const paginationContainer = document.getElementById('pagination-container');
        if (!paginationContainer) return;

        let html = `
            <div class="flex items-center justify-between px-4 py-3 bg-white border-t border-gray-200 sm:px-6">
                <div class="flex-1 flex justify-between sm:hidden">
                    <button onclick="window.crudManager.previousPage()" 
                        ${this.currentPage === 1 ? 'disabled' : ''}
                        class="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                        Previous
                    </button>
                    <button onclick="window.crudManager.nextPage(${totalPages})" 
                        ${this.currentPage === totalPages ? 'disabled' : ''}
                        class="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                        Next
                    </button>
                </div>
                <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                    <div>
                        <p class="text-sm text-gray-700">
                            Showing <span class="font-medium">${(this.currentPage - 1) * this.itemsPerPage + 1}</span>
                            to <span class="font-medium">${Math.min(this.currentPage * this.itemsPerPage, totalItems)}</span>
                            of <span class="font-medium">${totalItems}</span> results
                        </p>
                    </div>
                    <div class="flex gap-2">
                        <select onchange="window.crudManager.changeItemsPerPage(this.value)" 
                            class="border border-gray-300 rounded-md px-3 py-1 text-sm">
                            <option value="10" ${this.itemsPerPage === 10 ? 'selected' : ''}>10 per page</option>
                            <option value="25" ${this.itemsPerPage === 25 ? 'selected' : ''}>25 per page</option>
                            <option value="50" ${this.itemsPerPage === 50 ? 'selected' : ''}>50 per page</option>
                        </select>
                        <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                            ${Array.from({length: totalPages}, (_, i) => i + 1).map(page => `
                                <button onclick="window.crudManager.goToPage(${page})"
                                    class="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium 
                                    ${page === this.currentPage ? 'text-blue-600 bg-blue-50' : 'text-gray-700 hover:bg-gray-50'}">
                                    ${page}
                                </button>
                            `).join('')}
                        </nav>
                    </div>
                </div>
            </div>
        `;

        paginationContainer.innerHTML = html;
    }

    sort(column) {
        if (this.sortColumn === column) {
            this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
        } else {
            this.sortColumn = column;
            this.sortDirection = 'asc';
        }
        this.refresh();
    }

    search(term) {
        this.searchTerm = term;
        this.currentPage = 1;
        this.refresh();
    }

    filter(key, value) {
        this.filters[key] = value;
        this.currentPage = 1;
        this.refresh();
    }

    changeItemsPerPage(value) {
        this.itemsPerPage = parseInt(value);
        this.currentPage = 1;
        this.refresh();
    }

    goToPage(page) {
        this.currentPage = page;
        this.refresh();
    }

    previousPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.refresh();
        }
    }

    nextPage(totalPages) {
        if (this.currentPage < totalPages) {
            this.currentPage++;
            this.refresh();
        }
    }

    exportCSV() {
        const data = this.getFilteredData();
        if (data.length === 0) return;

        const headers = Object.keys(data[0]);
        const csv = [
            headers.join(','),
            ...data.map(row => headers.map(header => JSON.stringify(row[header] || '')).join(','))
        ].join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${this.entity}_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
    }

    // Override these in specific implementations
    viewItem(id) { console.log('View', id); }
    editItem(id) { console.log('Edit', id); }
    deleteItem(id) {
        if (confirm('Are you sure you want to delete this item?')) {
            this.dataManager.delete(this.entity, id);
            this.refresh();
        }
    }
    createItem(formData) {
        this.dataManager.create(this.entity, formData);
        this.refresh();
    }
    updateItem(id, formData) {
        this.dataManager.update(this.entity, id, formData);
        this.refresh();
    }

    refresh() {
        // Trigger re-render - override this
        console.log('Refresh triggered');
    }
}
