startPage((signedInUser) => {
    const el = (id) => document.getElementById(id);
    let user = signedInUser;
    const summary = getStudentSummary(user);

    function renderIdentity() {
        el('profile-name').textContent = user.name;
        el('profile-email').textContent = user.email;
        el('profile-initials').textContent = user.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase();
    }

    el('profile-stats').innerHTML = [
        ['current_gpa', 'Current GPA', summary.gpa === null ? '–' : summary.gpa.toFixed(2)],
        ['active_courses', 'Active Courses', summary.courses.length],
        ['enrolled_credits', 'Enrolled Credits', summary.credits],
        ['quiz_average', 'Quiz Average', summary.quizAverage === null ? '–' : `${summary.quizAverage}%`],
    ].map(([key, label, value]) => `<div class="text-center">
            <div class="text-2xl font-bold text-blue-600 dark:text-blue-400">${value}</div>
            <div class="text-sm text-gray-600 dark:text-gray-300" data-i18n="${key}">${label}</div></div>`).join('');

    const nothing = '<p class="text-gray-500 dark:text-gray-400" data-i18n="nothing_here">Nothing here yet.</p>';
    el('course-grades').innerHTML = summary.courses.length ? `
        <table class="w-full text-start dark:text-gray-200">
            <thead><tr class="border-b dark:border-gray-700 text-sm text-gray-500">
                <th class="py-2 text-start" data-i18n="course">Course</th><th data-i18n="course_credits">Credits</th>
                <th data-i18n="grade">Grade</th><th data-i18n="attendance">Attendance</th></tr></thead>
            <tbody>${summary.courses.map((c) => `<tr class="border-b dark:border-gray-700">
                <td class="py-3">${escapeHtml(c.code)} – ${escapeHtml(c.name)}</td>
                <td class="text-center">${escapeHtml(c.credits)}</td>
                <td class="text-center font-semibold">${escapeHtml(c.grade || '–')}</td>
                <td class="text-center">${escapeHtml(c.attendance || '–')}</td></tr>`).join('')}</tbody>
        </table>` : nothing;

    const chart = el('quiz-chart');
    if (!summary.quizzes.length) chart.innerHTML = nothing;
    else if (typeof echarts !== 'undefined') {
        echarts.init(chart).setOption({
            tooltip: { trigger: 'axis' },
            xAxis: { type: 'category', data: summary.quizzes.map((q) => q.date) },
            yAxis: { type: 'value', min: 0, max: 100, axisLabel: { formatter: '{value}%' } },
            series: [{
                type: 'line', data: summary.quizzes.map((q) => q.score), itemStyle: { color: '#2D4CC8' }, areaStyle: { opacity: 0.1 },
            }],
        });
    }

    renderAchievements(summary.achievements);

    // GPA calculator: starts from the real grades and lets the student try others
    el('gpa-inputs').innerHTML = summary.courses.map((c, i) => `
        <label class="flex justify-between items-center dark:text-gray-200">${escapeHtml(c.code)}
            <select data-index="${i}" class="border rounded px-2 py-1 dark:bg-gray-700 dark:border-gray-600">
                <option value="">–</option>
                ${Object.keys(GRADE_POINTS).map((g) => `<option ${g === c.grade ? 'selected' : ''}>${g}</option>`).join('')}
            </select></label>`).join('');
    function project() {
        const picks = [...document.querySelectorAll('#gpa-inputs select')];
        const gpa = calculateGPA(picks.map((s) => ({ grade: s.value, credits: summary.courses[s.dataset.index].credits })));
        el('projected-gpa').textContent = gpa === null ? '–' : gpa.toFixed(2);
    }
    el('gpa-inputs').addEventListener('change', project);
    project();

    const modal = el('profile-modal');
    el('edit-profile').addEventListener('click', () => {
        el('profile-form').elements.name.value = user.name;
        el('profile-form').elements.email.value = user.email;
        modal.classList.remove('hidden');
    });
    el('cancel-edit').addEventListener('click', () => modal.classList.add('hidden'));
    el('profile-form').addEventListener('submit', (event) => {
        event.preventDefault();
        const values = Object.fromEntries(new FormData(event.target));
        const owner = authManager.findByEmail(values.email);
        if (owner && owner.id !== user.id) {
            showNotification('An account with this email already exists.', 'error');
            return;
        }
        user = dataManager.update('users', user.id, { name: values.name.trim() || user.name, email: values.email.trim() });
        renderIdentity();
        modal.classList.add('hidden');
    });

    el('download-transcript').addEventListener('click', () => {
        downloadCSV('transcript.csv', ['Code', 'Course', 'Credits', 'Grade'],
            summary.courses.map((c) => [c.code, c.name, c.credits, c.grade]));
    });
    renderIdentity();
});
