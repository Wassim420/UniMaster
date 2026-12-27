startPage((user) => {
    const courses = dataManager.getCourses(user.id);
    const courseIds = courses.map((c) => c.id);
    fillCourseSelect('courseSelect', courses, false);

    new TablePage({
        entity: 'resources',
        columns: [
            { key: 'title', label: 'Title', i18n: 'title' },
            { key: 'type', label: 'Type', i18n: 'type' },
            { key: 'courseName', label: 'Course', i18n: 'course' },
            { key: 'uploadDate', label: 'Uploaded', i18n: 'upload_date' },
            { key: 'size', label: 'Size', i18n: 'size' },
            { key: 'downloads', label: 'Downloads', i18n: 'downloads' },
        ],
        rows: () => dataManager.getResources().filter((r) => courseIds.includes(r.courseId)),
        filters: { filterType: 'type' },
        actions: ['edit', 'delete'],
        toRecord: (values, existing) => ({
            ...values,
            courseId: Number(values.courseId),
            uploadDate: existing ? existing.uploadDate : isoDate(),
            downloads: existing ? existing.downloads : 0,
        }),
    });
});
