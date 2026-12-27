/** Figures and lists for each role, calculated from the stored data. */
const DASHBOARDS = {
    Student(user) {
        const s = getStudentSummary(user);
        document.getElementById('achievements-panel').classList.remove('hidden');
        renderAchievements(s.achievements);
        return {
            phrases: ['Smart Learning', 'Personalized Growth', 'Academic Success'],
            stats: [
                ['current_gpa', 'Current GPA', s.gpa === null ? '–' : s.gpa.toFixed(2)],
                ['active_courses', 'Active Courses', s.courses.length],
                ['enrolled_credits', 'Enrolled Credits', s.credits],
                ['quiz_average', 'Quiz Average', s.quizAverage === null ? '–' : `${s.quizAverage}%`],
            ],
            quickStats: [
                ['assignments_due', 'Assignments due', s.dueAssignments.length],
                ['submitted', 'Submitted', s.submissions.length],
                ['quizzes_taken', 'Quizzes Taken', s.quizzes.length],
            ],
            tasks: s.dueAssignments.map((a) => [a.title, `${a.courseName} · ${a.dueDate}`]),
        };
    },

    Professor(user) {
        const courses = dataManager.getCourses(user.id);
        const mine = (item) => courses.some((c) => c.id === item.courseId);
        const enrollments = dataManager.getEnrollments().filter(mine);
        const pending = dataManager.getSubmissions().filter((s) => mine(s) && s.status === 'Pending');
        const graded = enrollments.filter((e) => e.grade in GRADE_POINTS);
        const average = graded.reduce((sum, e) => sum + GRADE_POINTS[e.grade], 0) / graded.length;
        return {
            phrases: ['Class Management', 'Student Analytics', 'Curriculum Planning'],
            stats: [
                ['courses_taught', 'Courses Taught', courses.length],
                ['total_students', 'Total Students', new Set(enrollments.map((e) => e.userId)).size],
                ['pending_grading', 'Pending Grading', pending.length],
                ['class_average', 'Class Average', graded.length ? average.toFixed(2) : '–'],
            ],
            quickStats: [
                ['assignments', 'Assignments', dataManager.getAssignments().filter(mine).length],
                ['resources', 'Resources', dataManager.getResources().filter(mine).length],
            ],
            tasks: pending.map((s) => [s.assignmentTitle, `${s.studentName} · ${s.submissionDate}`]),
        };
    },

    Admin() {
        const users = dataManager.getAll('users');
        const courses = dataManager.getCourses();
        const full = courses.filter((c) => c.status === 'Active' && c.enrolled >= c.capacity * 0.9);
        return {
            phrases: ['System Monitoring', 'User Management', 'Platform Overview'],
            stats: [
                ['total_users', 'Total Users', users.length],
                ['active_courses', 'Active Courses', courses.filter((c) => c.status === 'Active').length],
                ['assignments', 'Assignments', dataManager.getAll('assignments').length],
                ['resources', 'Resources', dataManager.getAll('resources').length],
            ],
            quickStats: ['Student', 'Professor', 'Admin', 'Direction'].map((role) => (
                [role.toLowerCase(), role, users.filter((u) => u.role === role).length]
            )),
            tasksTitle: ['nearly_full', 'Nearly Full Courses'],
            tasks: full.map((c) => [`${c.code} – ${c.name}`, `${c.enrolled} / ${c.capacity}`]),
        };
    },

    Direction() {
        const analytics = dataManager.getAll('analytics');
        const students = analytics.reduce((sum, a) => sum + a.enrollment, 0);
        const gpa = analytics.reduce((sum, a) => sum + a.averageGPA * a.enrollment, 0) / students;
        const money = (text) => Number(text.replace(/[$,]/g, ''));
        const finance = dataManager.getAll('financial');
        const total = (key) => finance.reduce((sum, f) => sum + money(f[key]), 0);
        const millions = (n) => `$${(n / 1e6).toFixed(2)}M`;
        return {
            phrases: ['Strategic Overview', 'Performance Metrics', 'Institutional Growth'],
            stats: [
                ['total_revenue', 'Total Revenue', millions(total('revenue'))],
                ['total_students', 'Total Students', students.toLocaleString('en')],
                ['average_gpa', 'Average GPA', gpa.toFixed(2)],
                ['departments', 'Departments', dataManager.getAll('departments').length],
            ],
            quickStats: [
                ['expenses', 'Expenses', millions(total('expenses'))],
                ['budget', 'Budget', millions(total('budget'))],
            ],
            tasksTitle: ['graduation_rate', 'Graduation Rate'],
            tasks: analytics.map((a) => [a.department, `${a.graduationRate} · ${a.trend}`]),
        };
    },
};

const STAT_COLORS = ['text-blue-600 dark:text-blue-400', 'text-green-600 dark:text-green-400',
    'text-purple-600 dark:text-purple-400', 'text-orange-600 dark:text-orange-400'];

/** Recent log entries: everyone's for managers, only their own for others. */
function recentActivity(user) {
    const seesAll = ['Admin', 'Direction'].includes(user.role);
    return dataManager.getAll('logs').filter((l) => seesAll || l.user === user.email).slice(-4).reverse();
}

function renderList(id, items) {
    document.getElementById(id).innerHTML = items.slice(0, 5).map(([title, detail]) => `
        <div class="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <p class="font-medium text-gray-800 dark:text-gray-200 text-sm">${escapeHtml(title)}</p>
            <p class="text-xs text-gray-600 dark:text-gray-400">${escapeHtml(detail)}</p>
        </div>`).join('') || '<p class="text-sm text-gray-500 dark:text-gray-400" data-i18n="nothing_here">Nothing here yet.</p>';
}

// ── AI assistant demo ───────────────────────────────────────────────────────

const EXPLANATIONS = {
    calculus: 'Calculus is the study of continuous change. Differential calculus covers rates of change, and integral calculus covers accumulation and areas under curves.',
    'machine learning': 'Machine learning is a branch of artificial intelligence in which systems find patterns in data and use them to make predictions, instead of following hand-written rules.',
    'quantum physics': 'Quantum physics describes matter and energy at the scale of atoms, where energy comes in discrete amounts and particles can be in several states at once.',
    programming: 'Programming is writing instructions that a computer can follow to perform a task or solve a problem.',
};

function demoReply(message) {
    const text = message.toLowerCase();
    const topic = Object.keys(EXPLANATIONS).find((name) => text.includes(name));
    if (topic) return EXPLANATIONS[topic];
    if (/\bquiz/.test(text)) return 'Open the Quiz page to test yourself in computer science, mathematics or physics.';
    if (/\bsummar/.test(text)) return 'This demo cannot read files, so it has nothing to summarize yet.';
    if (/\b(hello|hi|hey)\b/.test(text)) return "Hello! Ask me to explain one of the topics I know.";
    return `This is a scripted demo. Try asking about: ${Object.keys(EXPLANATIONS).join(', ')}.`;
}

function setupAssistant() {
    const input = document.getElementById('ai-chat-input');
    const messages = document.getElementById('ai-chat-messages');

    function addMessage(text, fromUser) {
        const bubble = document.createElement('p');
        bubble.className = `mb-4 p-3 rounded-lg max-w-xs text-sm ${fromUser
            ? 'bg-blue-100 ms-auto dark:bg-blue-900 dark:text-blue-100'
            : 'bg-white border dark:bg-gray-700 dark:text-white dark:border-gray-600'}`;
        bubble.textContent = text;
        messages.appendChild(bubble);
        messages.scrollTop = messages.scrollHeight;
    }

    function send(text) {
        if (!text.trim()) return;
        addMessage(text.trim(), true);
        setTimeout(() => addMessage(demoReply(text), false), 400);
    }

    const sendInput = () => { send(input.value); input.value = ''; };
    document.getElementById('ai-send-button').addEventListener('click', sendInput);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendInput(); });
    document.querySelectorAll('.ai-quick-action').forEach((button) => {
        button.addEventListener('click', () => send(button.dataset.message));
    });
}

startPage((user) => {
    const view = DASHBOARDS[user.role](user);

    document.getElementById('dashboard-stats-grid').innerHTML = view.stats.map(([key, label, value], i) => `
        <div class="card-hover rounded-xl p-6 text-center bg-white shadow-lg dark:bg-gray-800">
            <div class="text-3xl font-bold mb-2 ${STAT_COLORS[i]}">${escapeHtml(value)}</div>
            <div class="text-gray-600 dark:text-gray-300 font-medium" data-i18n="${key}">${label}</div>
        </div>`).join('');

    document.getElementById('quick-stats-list').innerHTML = view.quickStats.map(([key, label, value]) => `
        <div class="flex justify-between">
            <span class="text-gray-600 dark:text-gray-400" data-i18n="${key}">${label}</span>
            <span class="font-semibold text-blue-600 dark:text-blue-400">${escapeHtml(value)}</span>
        </div>`).join('');

    if (view.tasksTitle) {
        const title = document.getElementById('upcoming-tasks-title');
        [title.dataset.i18n, title.textContent] = view.tasksTitle;
    }
    renderList('upcoming-tasks-list', view.tasks);
    renderList('recent-activity-list', recentActivity(user).map((l) => (
        [`${l.action} · ${l.entity}`, `${l.user} · ${l.timestamp}`]
    )));

    const hero = document.getElementById('hero-typed-text');
    if (typeof Typed === 'undefined') [hero.textContent] = view.phrases;
    else {
        new Typed(hero, {
            strings: view.phrases, typeSpeed: 50, backSpeed: 30, backDelay: 2000, loop: true,
        });
    }
    setupAssistant();
});
