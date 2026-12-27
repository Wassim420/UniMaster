startPage((user) => {
    const el = (id) => document.getElementById(id);
    let filter = 'all';
    let openCourse = null;

    const enrollment = (courseId) => dataManager.getEnrollments()
        .find((e) => e.userId === user.id && e.courseId === courseId);

    function courseList() {
        return dataManager.getCourses()
            .map((c) => ({
                ...c,
                enrollment: enrollment(c.id),
                instructor: dataManager.getById('users', c.professorId)?.name || '-',
                full: c.enrolled >= c.capacity,
            }))
            .filter((c) => c.status === 'Active' || c.enrollment);
    }

    function render() {
        const term = el('course-search').value.trim().toLowerCase();
        const matches = {
            all: () => true,
            enrolled: (c) => c.enrollment,
            available: (c) => !c.enrollment && !c.full,
            full: (c) => c.full,
        }[filter];
        const courses = courseList().filter((c) => matches(c)
            && (!term || `${c.code} ${c.name} ${c.instructor}`.toLowerCase().includes(term)));

        el('courses-container').innerHTML = courses.map((c) => `
            <button type="button" data-course="${c.id}"
                class="course-card card-hover text-start bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border dark:border-gray-700">
                <span class="flex justify-between text-sm text-gray-500 dark:text-gray-400 mb-2">
                    <span>${escapeHtml(c.code)}</span>
                    <span>${escapeHtml(c.credits)} <span data-i18n="course_credits">Credits</span></span>
                </span>
                <span class="block text-lg font-semibold text-gray-800 dark:text-white">${escapeHtml(c.name)}</span>
                <span class="block text-gray-600 dark:text-gray-300 mb-4">${escapeHtml(c.instructor)}</span>
                <span class="flex justify-between text-sm">
                    <span class="text-gray-500 dark:text-gray-400">${escapeHtml(c.enrolled)} / ${escapeHtml(c.capacity)}</span>
                    ${c.enrollment
                        ? '<span class="font-semibold text-green-600 dark:text-green-400" data-i18n="filter_enrolled">Enrolled</span>'
                        : `<span class="font-semibold text-blue-600 dark:text-blue-400" data-i18n="${c.full ? 'filter_full' : 'filter_available'}">${c.full ? 'Full' : 'Available'}</span>`}
                </span>
            </button>`).join('')
            || '<p class="text-gray-500 dark:text-gray-400" data-i18n="no_results">No results found</p>';
        langManager.translatePage();
    }

    const line = (main, side) => `
        <div class="flex justify-between items-center gap-4 p-3 border rounded-lg dark:border-gray-700 dark:text-gray-200">
            <span>${main}</span>${side}</div>`;
    const empty = '<p class="text-sm text-gray-500 dark:text-gray-400" data-i18n="nothing_here">Nothing here yet.</p>';

    function openModal(courseId) {
        const course = courseList().find((c) => c.id === courseId);
        openCourse = course;
        const resources = dataManager.getResources().filter((r) => r.courseId === courseId);
        const assignments = dataManager.getAssignments().filter((a) => a.courseId === courseId);
        const submissions = dataManager.getSubmissions().filter((s) => s.studentId === user.id);

        el('modal-course-title').textContent = `${course.code} – ${course.name}`;
        el('modal-course-instructor').textContent = course.instructor;
        el('modal-course-semester').textContent = course.semester;
        el('modal-course-description').textContent = course.department;
        el('modal-course-credits').textContent = course.credits;
        el('modal-course-grade').textContent = course.enrollment?.grade || '–';
        el('modal-attendance').textContent = course.enrollment?.attendance || '–';
        el('modal-places').textContent = Math.max(course.capacity - course.enrolled, 0);
        el('modal-total-materials').textContent = resources.length;
        el('modal-total-assignments').textContent = assignments.length;

        el('modal-course-materials').innerHTML = resources
            .map((r) => line(escapeHtml(r.title), `<span class="text-sm text-gray-500">${escapeHtml(r.type)} · ${escapeHtml(r.size)}</span>`))
            .join('') || empty;
        el('modal-course-assignments').innerHTML = assignments.map((a) => {
            const submission = submissions.find((s) => s.assignmentId === a.id);
            let side = '';
            if (submission) {
                side = submission.status === 'Graded'
                    ? `<strong>${escapeHtml(submission.grade)} / ${escapeHtml(a.maxPoints)}</strong>`
                    : '<span data-i18n="submitted">Submitted</span>';
            } else if (course.enrollment && a.status === 'Active') {
                side = `<button data-submit="${a.id}" data-i18n="submit" class="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700">Submit</button>`;
            }
            return line(`${escapeHtml(a.title)}<br><small>${escapeHtml(a.dueDate)}</small>`, side);
        }).join('') || empty;

        el('modal-enroll').classList.toggle('hidden', Boolean(course.enrollment) || course.full);
        el('course-modal').classList.remove('hidden');
        langManager.translatePage();
    }

    const closeModal = () => el('course-modal').classList.add('hidden');

    function enroll() {
        const course = dataManager.getById('coursesManage', openCourse.id);
        if (enrollment(course.id) || course.enrolled >= course.capacity) return;
        dataManager.create('students', {
            userId: user.id,
            studentId: `S${String(user.id).padStart(3, '0')}`,
            courseId: course.id,
            grade: null,
            attendance: null,
            status: 'Enrolled',
        });
        dataManager.update('coursesManage', course.id, { enrolled: course.enrolled + 1 });
        showNotification(langManager.t('enrolled_ok', 'You are enrolled.'), 'success');
        openModal(course.id);
        render();
    }

    function submitAssignment(assignmentId) {
        dataManager.create('submissions', {
            studentId: user.id, assignmentId, submissionDate: isoDate(), grade: null, feedback: '', status: 'Pending',
        });
        showNotification(langManager.t('submitted_ok', 'Assignment submitted.'), 'success');
        openModal(openCourse.id);
    }

    el('courses-container').addEventListener('click', (e) => {
        const card = e.target.closest('[data-course]');
        if (card) openModal(Number(card.dataset.course));
    });
    el('course-modal').addEventListener('click', (e) => {
        const button = e.target.closest('[data-submit]');
        if (button) submitAssignment(Number(button.dataset.submit));
        else if (e.target === el('course-modal')) closeModal();
    });
    el('close-modal').addEventListener('click', closeModal);
    el('modal-enroll').addEventListener('click', enroll);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
    el('course-search').addEventListener('input', render);
    document.querySelectorAll('.course-filter').forEach((button) => {
        button.addEventListener('click', () => {
            document.querySelectorAll('.course-filter').forEach((b) => b.classList.toggle('active', b === button));
            filter = button.dataset.filter;
            render();
        });
    });
    render();
});
