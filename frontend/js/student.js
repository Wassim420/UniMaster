/** What a student has achieved, worked out from their stored records. */
function getStudentSummary(user) {
    const courses = dataManager.getEnrollments()
        .filter((e) => e.userId === user.id)
        .map((e) => ({ ...dataManager.getById('coursesManage', e.courseId), grade: e.grade, attendance: e.attendance }));
    const quizzes = dataManager.getAll('quizResults').filter((r) => r.userId === user.id);
    const submissions = dataManager.getSubmissions().filter((s) => s.studentId === user.id);
    const submitted = submissions.map((s) => s.assignmentId);
    const dueAssignments = dataManager.getAssignments()
        .filter((a) => courses.some((c) => c.id === a.courseId) && a.status === 'Active'
            && a.dueDate >= isoDate() && !submitted.includes(a.id))
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    const gpa = calculateGPA(courses);
    const average = quizzes.length
        ? Math.round(quizzes.reduce((sum, q) => sum + q.score, 0) / quizzes.length) : null;

    return {
        courses,
        quizzes,
        submissions,
        dueAssignments,
        gpa,
        quizAverage: average,
        credits: courses.reduce((sum, c) => sum + c.credits, 0),
        achievements: [
            { key: 'ach_first_course', label: 'Enrolled in a course', earned: courses.length > 0 },
            { key: 'ach_first_quiz', label: 'Completed a quiz', earned: quizzes.length > 0 },
            { key: 'ach_perfect', label: 'Scored 100% on a quiz', earned: quizzes.some((q) => q.score === 100) },
            { key: 'ach_submission', label: 'Submitted an assignment', earned: submissions.length > 0 },
            { key: 'ach_gpa', label: 'GPA of 3.5 or higher', earned: gpa !== null && gpa >= 3.5 },
        ],
    };
}

function renderAchievements(achievements) {
    document.getElementById('achievements-list').innerHTML = achievements.map((a) => `
        <div class="flex items-center gap-3 ${a.earned ? '' : 'opacity-50'}">
            <span class="text-xl" aria-hidden="true">${a.earned ? '🏆' : '🔒'}</span>
            <span class="text-gray-800 dark:text-gray-200" data-i18n="${a.key}">${a.label}</span>
        </div>`).join('');
}
