const QUIZ_SECONDS = 300;
const CIRCLE_LENGTH = 175.929; // circumference of the progress rings

/** One attempt at a quiz: which answers were chosen, and the score. */
class QuizAttempt {
    constructor(subject) {
        this.subject = subject;
        this.questions = QUIZZES[subject].questions;
        this.answers = this.questions.map(() => null);
        this.index = 0;
    }

    get correct() {
        return this.questions.filter((q, i) => q.correct === this.answers[i]).length;
    }

    get percentage() {
        return Math.round((this.correct / this.questions.length) * 100);
    }
}

startPage((user) => {
    const el = (id) => document.getElementById(id);
    let attempt = null;
    let timer = null;
    let timeLeft = 0;

    function show(section) {
        ['quiz-selection', 'quiz-interface', 'quiz-results'].forEach((id) => {
            el(id).classList.toggle('hidden', id !== section);
        });
    }

    function renderSubjects() {
        el('quiz-subjects').innerHTML = Object.entries(QUIZZES).map(([subject, quiz]) => `
            <div class="card-hover bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
                <h3 class="text-lg font-semibold text-gray-800 dark:text-white mb-2">${quiz.title}</h3>
                <p class="text-gray-600 dark:text-gray-300 mb-4">${quiz.questions.length} questions · ${formatDuration(QUIZ_SECONDS)}</p>
                <button data-subject="${subject}" data-i18n="start_quiz"
                    class="start-quiz bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">Start Quiz</button>
            </div>`).join('');
    }

    function renderHistory() {
        const results = dataManager.getAll('quizResults').filter((r) => r.userId === user.id);
        el('quiz-history').innerHTML = Object.entries(QUIZZES).map(([subject, quiz]) => {
            const scores = results.filter((r) => r.subject === subject).map((r) => r.score);
            const average = scores.reduce((sum, s) => sum + s, 0) / scores.length;
            const row = (key, label, value) => `
                <div class="flex justify-between dark:text-gray-200"><span data-i18n="${key}">${label}</span>
                    <strong>${value}</strong></div>`;
            return `<div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 space-y-2">
                <h3 class="text-lg font-semibold text-gray-800 dark:text-white">${quiz.title}</h3>
                ${row('quizzes_taken', 'Quizzes Taken', scores.length)}
                ${row('average_score', 'Average Score', scores.length ? `${Math.round(average)}%` : '–')}
                ${row('best_score', 'Best Score', scores.length ? `${Math.max(...scores)}%` : '–')}
            </div>`;
        }).join('');
    }

    function renderQuestion() {
        const { index, questions, answers } = attempt;
        const question = questions[index];
        el('quiz-progress-text').textContent = `${index + 1} / ${questions.length}`;
        el('quiz-question').textContent = question.question;
        el('quiz-options').innerHTML = question.options.map((option, i) => `
            <button type="button" data-option="${i}" aria-pressed="${answers[index] === i}"
                class="quiz-option block w-full text-start p-4 border rounded-lg dark:border-gray-600 dark:text-gray-200 ${answers[index] === i ? 'selected' : ''}">
                <strong>${String.fromCharCode(65 + i)}.</strong> ${escapeHtml(option)}</button>`).join('');
        el('prev-question').disabled = index === 0;
        el('next-question').disabled = answers[index] === null;

        const done = index / questions.length;
        el('progress-percentage').textContent = `${Math.round(done * 100)}%`;
        el('progress-circle-fill').setAttribute('stroke-dashoffset', CIRCLE_LENGTH * (1 - done));
    }

    function renderTimer() {
        el('timer-display').textContent = formatDuration(timeLeft);
        el('timer-circle-fill').setAttribute('stroke-dashoffset', CIRCLE_LENGTH * (1 - timeLeft / QUIZ_SECONDS));
    }

    function start(subject) {
        attempt = new QuizAttempt(subject);
        timeLeft = QUIZ_SECONDS;
        el('quiz-subject-title').textContent = QUIZZES[subject].title;
        show('quiz-interface');
        renderQuestion();
        renderTimer();
        clearInterval(timer);
        timer = setInterval(() => {
            timeLeft -= 1;
            renderTimer();
            if (timeLeft <= 0) finish();
        }, 1000);
    }

    function advance() {
        attempt.index += 1;
        if (attempt.index < attempt.questions.length) renderQuestion();
        else finish();
    }

    function finish() {
        clearInterval(timer);
        dataManager.create('quizResults', {
            userId: user.id, subject: attempt.subject, score: attempt.percentage, date: isoDate(),
        });
        el('final-score').textContent = `${attempt.percentage}%`;
        el('correct-answers').textContent = `${attempt.correct} / ${attempt.questions.length}`;
        el('time-taken').textContent = formatDuration(QUIZ_SECONDS - timeLeft);
        el('answer-review').classList.add('hidden');
        show('quiz-results');
        renderChart();
        renderHistory();
        langManager.translatePage();
    }

    function renderChart() {
        if (typeof echarts === 'undefined') return;
        const right = attempt.questions.map((q, i) => (q.correct === attempt.answers[i] ? 1 : 0));
        echarts.init(el('performance-chart')).setOption({
            xAxis: { type: 'category', data: right.map((_, i) => `Q${i + 1}`) },
            yAxis: { show: false, max: 1 },
            series: [{
                type: 'bar',
                barMaxWidth: 80,
                data: right.map((ok) => ({ value: ok || 0.15, itemStyle: { color: ok ? '#22c55e' : '#ef4444' } })),
                label: { show: true, position: 'top', formatter: (p) => (right[p.dataIndex] ? '✓' : '✗') },
            }],
        }, true);
    }

    function reviewAnswers() {
        el('answer-review').innerHTML = attempt.questions.map((q, i) => {
            const chosen = attempt.answers[i];
            return `<div class="p-4 border rounded-lg dark:border-gray-600 dark:text-gray-200">
                <p class="font-semibold mb-2">${i + 1}. ${escapeHtml(q.question)}</p>
                ${chosen !== null && chosen !== q.correct ? `<p class="text-red-600 dark:text-red-400">✗ ${escapeHtml(q.options[chosen])}</p>` : ''}
                <p class="text-green-600 dark:text-green-400">✓ ${escapeHtml(q.options[q.correct])}</p>
                <p class="text-sm text-gray-600 dark:text-gray-400 mt-2">${escapeHtml(q.explanation)}</p>
            </div>`;
        }).join('');
        el('answer-review').classList.toggle('hidden');
    }

    el('quiz-subjects').addEventListener('click', (e) => {
        const button = e.target.closest('[data-subject]');
        if (button) start(button.dataset.subject);
    });
    el('quiz-options').addEventListener('click', (e) => {
        const button = e.target.closest('[data-option]');
        if (!button) return;
        attempt.answers[attempt.index] = Number(button.dataset.option);
        renderQuestion();
    });
    el('next-question').addEventListener('click', advance);
    el('skip-question').addEventListener('click', () => {
        attempt.answers[attempt.index] = null;
        advance();
    });
    el('prev-question').addEventListener('click', () => {
        attempt.index -= 1;
        renderQuestion();
    });
    el('retake-quiz').addEventListener('click', () => start(attempt.subject));
    el('try-another-quiz').addEventListener('click', () => show('quiz-selection'));
    el('review-answers').addEventListener('click', reviewAnswers);

    renderSubjects();
    renderHistory();
});
