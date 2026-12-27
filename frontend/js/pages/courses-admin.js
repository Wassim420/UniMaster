startPage(() => {
    const professors = dataManager.getAll('users').filter((u) => u.role === 'Professor');
    document.getElementById('professorSelect').innerHTML = professors
        .map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)}</option>`).join('');

    new TablePage({
        entity: 'coursesManage',
        columns: [
            { key: 'code', label: 'Code', i18n: 'course_code' },
            { key: 'name', label: 'Name', i18n: 'course_name' },
            { key: 'credits', label: 'Credits', i18n: 'course_credits' },
            { key: 'department', label: 'Department', i18n: 'department' },
            { key: 'professor', label: 'Professor', i18n: 'professor' },
            { key: 'semester', label: 'Semester', i18n: 'semester' },
            { key: 'capacity', label: 'Capacity', i18n: 'capacity' },
            { key: 'enrolled', label: 'Enrolled', i18n: 'enrolled' },
            { key: 'status', label: 'Status', i18n: 'status', badge: true },
        ],
        rows: () => dataManager.getCourses().map((c) => ({
            ...c, professor: dataManager.getById('users', c.professorId)?.name,
        })),
        filters: { filterDepartment: 'department', filterStatus: 'status' },
        actions: ['edit', 'delete'],
        toRecord: (values, existing) => ({
            ...values,
            credits: Number(values.credits),
            capacity: Number(values.capacity),
            professorId: Number(values.professorId),
            enrolled: existing ? existing.enrolled : 0,
        }),
    });
});
