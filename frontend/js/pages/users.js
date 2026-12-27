startPage((user) => {
    new TablePage({
        entity: 'users',
        columns: [
            { key: 'name', label: 'Name', i18n: 'full_name' },
            { key: 'email', label: 'Email', i18n: 'email' },
            { key: 'role', label: 'Role', i18n: 'role', badge: true },
            { key: 'status', label: 'Status', i18n: 'status', badge: true },
            { key: 'registrationDate', label: 'Registered', i18n: 'registration_date' },
        ],
        rows: () => dataManager.getAll('users'),
        filters: { filterRole: 'role', filterStatus: 'status' },
        actions: ['edit', 'delete'],
        toRecord(values, existing) {
            const owner = authManager.findByEmail(values.email);
            if (owner && owner.id !== existing?.id) return 'An account with this email already exists.';
            if (existing?.id === user.id && (values.role !== user.role || values.status !== 'Active')) {
                return 'You cannot change your own role or status.';
            }
            return { ...values, registrationDate: values.registrationDate || isoDate() };
        },
        canDelete: (item) => (item.id === user.id ? 'You cannot delete your own account.' : true),
    });
});
