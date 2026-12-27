startPage((user) => {
    const courseIds = dataManager.getCourses(user.id).map((c) => c.id);
    const table = new TablePage({
        entity: 'submissions',
        columns: [
            { key: 'studentName', label: 'Student', i18n: 'student' },
            { key: 'assignmentTitle', label: 'Assignment', i18n: 'assignment' },
            { key: 'submissionDate', label: 'Submitted', i18n: 'submitted' },
            { key: 'grade', label: 'Grade', i18n: 'grade' },
            { key: 'maxPoints', label: 'Max Points', i18n: 'max_points' },
            { key: 'status', label: 'Status', i18n: 'status', badge: true },
        ],
        rows: () => dataManager.getSubmissions().filter((s) => courseIds.includes(s.courseId)),
        filters: { filterStatus: 'status' },
        actions: [{
            name: 'grade',
            label: (item) => (item.status === 'Pending' ? 'Grade' : 'Update'),
            i18n: (item) => (item.status === 'Pending' ? 'grade' : 'update'),
            run(item) {
                document.querySelector('#crudForm [name=grade]').max = item.maxPoints;
                table.openForm(item);
            },
        }],
        toRecord: (values) => ({
            grade: Number(values.grade), feedback: values.feedback.trim(), status: 'Graded',
        }),
    });
});
