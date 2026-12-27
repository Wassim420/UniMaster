startPage(() => {
    new TablePage({
        entity: 'logs',
        columns: [
            { key: 'timestamp', label: 'Timestamp', i18n: 'timestamp' },
            { key: 'user', label: 'User', i18n: 'user' },
            { key: 'action', label: 'Action', i18n: 'action', badge: true },
            { key: 'entity', label: 'Entity', i18n: 'entity' },
        ],
        rows: () => dataManager.getAll('logs').sort((a, b) => (
            b.timestamp.localeCompare(a.timestamp) || b.id - a.id
        )),
        filters: { filterAction: 'action', filterEntity: 'entity' },
        pageSize: 25,
    });
});
