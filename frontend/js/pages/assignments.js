startPage((user) => {
    const courses = dataManager.getCourses(user.id);
    const courseIds = courses.map((c) => c.id);
    fillCourseSelect('filterCourse', courses, true);
    fillCourseSelect('courseSelect', courses, false);

    new TablePage({
        entity: 'assignments',
        columns: [
            { key: 'title', label: 'Title', i18n: 'title' },
            { key: 'courseName', label: 'Course', i18n: 'course' },
            { key: 'dueDate', label: 'Due Date', i18n: 'due_date' },
            { key: 'maxPoints', label: 'Points', i18n: 'max_points' },
            { key: 'submissions', label: 'Submissions', i18n: 'submissions' },
            { key: 'status', label: 'Status', i18n: 'status', badge: true },
        ],
        rows: () => dataManager.getAssignments().filter((a) => courseIds.includes(a.courseId)),
        filters: { filterCourse: 'courseId', filterStatus: 'status' },
        actions: ['edit', 'delete'],
        toRecord: (values) => ({
            ...values, maxPoints: Number(values.maxPoints), courseId: Number(values.courseId),
        }),
    });
});
