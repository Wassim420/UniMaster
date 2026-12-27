startPage((user) => {
    new TablePage({
        entity: 'coursesManage',
        columns: [
            { key: 'code', label: 'Code', i18n: 'course_code' },
            { key: 'name', label: 'Name', i18n: 'course_name' },
            { key: 'credits', label: 'Credits', i18n: 'course_credits' },
            { key: 'semester', label: 'Semester', i18n: 'semester' },
            { key: 'department', label: 'Department', i18n: 'department' },
            { key: 'capacity', label: 'Capacity', i18n: 'capacity' },
            { key: 'enrolled', label: 'Enrolled', i18n: 'enrolled' },
            { key: 'status', label: 'Status', i18n: 'status', badge: true },
        ],
        rows: () => dataManager.getCourses(user.id),
        filters: { filterStatus: 'status' },
        actions: ['edit', 'delete'],
        toRecord: (values, existing) => ({
            ...values,
            credits: Number(values.credits),
            capacity: Number(values.capacity),
            professorId: user.id,
            enrolled: existing ? existing.enrolled : 0,
        }),
    });
});
