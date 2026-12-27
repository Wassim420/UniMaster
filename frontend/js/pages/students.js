startPage((user) => {
    const courses = dataManager.getCourses(user.id);
    const courseIds = courses.map((c) => c.id);
    fillCourseSelect('filterCourse', courses, true);

    new TablePage({
        entity: 'students',
        columns: [
            { key: 'studentId', label: 'ID', i18n: 'student_id' },
            { key: 'name', label: 'Name', i18n: 'full_name' },
            { key: 'email', label: 'Email', i18n: 'email' },
            { key: 'courseName', label: 'Course', i18n: 'course' },
            { key: 'grade', label: 'Grade', i18n: 'grade' },
            { key: 'attendance', label: 'Attendance', i18n: 'attendance' },
        ],
        rows: () => dataManager.getEnrollments().filter((e) => courseIds.includes(e.courseId)),
        filters: { filterCourse: 'courseId' },
    });
});
