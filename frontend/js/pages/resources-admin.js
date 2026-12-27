startPage(() => {
    fillCourseSelect('filterCourse', dataManager.getCourses(), true);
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
        rows: () => dataManager.getResources(),
        filters: { filterType: 'type', filterCourse: 'courseId' },
        actions: ['view', 'delete'],
    });
});
