startPage(() => {
    fillCourseSelect('filterCourse', dataManager.getCourses(), true);
    const columns = [
        { key: 'title', label: 'Title', i18n: 'title' },
        { key: 'courseName', label: 'Course', i18n: 'course' },
        { key: 'dueDate', label: 'Due Date', i18n: 'due_date' },
        { key: 'maxPoints', label: 'Max Points', i18n: 'max_points' },
        { key: 'submissions', label: 'Submissions', i18n: 'submissions' },
        { key: 'status', label: 'Status', i18n: 'status', badge: true },
    ];
    new TablePage({
        entity: 'assignments',
        columns,
        details: [...columns, { key: 'description', label: 'Description', i18n: 'description' }],
        rows: () => dataManager.getAssignments(),
        filters: { filterCourse: 'courseId', filterStatus: 'status' },
        actions: ['view'],
    });
});
