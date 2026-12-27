/** Escape text before placing it inside HTML. */
function escapeHtml(value) {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(value ?? '').replace(/[&<>"']/g, (c) => map[c]);
}

/** Quote a CSV cell. A leading apostrophe stops spreadsheets running it as a formula. */
function csvCell(value) {
    let text = String(value ?? '');
    if (/^[=+\-@]/.test(text) && Number.isNaN(Number(text))) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
}

function downloadCSV(filename, headers, rows) {
    const csv = [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    link.download = filename;
    link.click();
    URL.revokeObjectURL(link.href);
}

/** Local date as YYYY-MM-DD, `offset` days from today. */
function isoDate(offset = 0) {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    const pad = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function formatDuration(seconds) {
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

const GRADE_POINTS = {
    A: 4, 'A-': 3.7, 'B+': 3.3, B: 3, 'B-': 2.7, 'C+': 2.3, C: 2, 'C-': 1.7, D: 1, F: 0,
};

/** Credit-weighted GPA of [{ grade, credits }], or null when nothing is graded yet. */
function calculateGPA(courses) {
    const graded = courses.filter((c) => c.grade in GRADE_POINTS);
    const credits = graded.reduce((sum, c) => sum + c.credits, 0);
    if (!credits) return null;
    return graded.reduce((sum, c) => sum + GRADE_POINTS[c.grade] * c.credits, 0) / credits;
}

function showNotification(message, type = 'info') {
    const colors = { success: 'bg-green-600', error: 'bg-red-600', info: 'bg-blue-600' };
    const note = document.createElement('div');
    note.setAttribute('role', 'status');
    note.className = `fixed bottom-4 right-4 p-4 rounded-lg shadow-lg z-50 text-white ${colors[type]}`;
    note.textContent = message;
    document.body.appendChild(note);
    setTimeout(() => note.remove(), 3000);
}
