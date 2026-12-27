const { test: base, expect } = require('@playwright/test');

const test = base.extend({
    // Fail any test in which the page throws, and keep tests independent of the network
    page: async ({ page }, use) => {
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        await page.route(/^https:/, (route) => route.abort());
        await use(page);
        expect(errors).toEqual([]);
    },
});

const open = (page, file) => page.goto(`/${file}`);
const rows = (page) => page.locator('#tableContainer tbody tr');

async function loginAs(page, role) {
    await open(page, 'index.html');
    await page.locator(`[data-role="${role}"]`).click();
    await page.locator('#demo-btn').click();
    await page.waitForURL(/dashboard/);
}

async function signUp(page, role, overrides = {}) {
    const values = {
        firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com', password: 'secret12', confirm: 'secret12', ...overrides,
    };
    await open(page, 'index.html');
    await page.locator(`[data-role="${role}"]`).click();
    await page.locator('#toggle-btn').click();
    for (const [name, value] of Object.entries(values)) await page.locator(`#signup-${name}`).fill(value);
    await page.locator('#signup-form [type=submit]').click();
}

const ACCESS = {
    Student: ['courses', 'quiz', 'profile'],
    Professor: ['courses-manage', 'assignments', 'submissions', 'students', 'resources'],
    Admin: ['users', 'courses-admin', 'assignments-admin', 'resources-admin', 'logs'],
    Direction: ['users'],
};
const ALL_PAGES = [...new Set(Object.values(ACCESS).flat())];

test.describe('access', () => {
    test('visitors are sent to the login page', async ({ page }) => {
        for (const name of ['dashboard', ...ALL_PAGES]) {
            await open(page, `${name}.html`);
            await expect(page).toHaveURL(/index/);
        }
    });

    for (const [role, allowed] of Object.entries(ACCESS)) {
        test(`${role} opens only their own pages`, async ({ page }) => {
            await loginAs(page, role);
            for (const name of ALL_PAGES) {
                await open(page, `${name}.html`);
                if (allowed.includes(name)) {
                    await expect(page.locator('#app-nav [aria-current=page]')).toBeVisible();
                    if (await page.locator('#tableContainer').count()) await expect(rows(page).first()).toBeVisible();
                } else {
                    await expect(page).toHaveURL(/dashboard/);
                }
            }
        });
    }

    test('the role card does not change what an account can do', async ({ page }) => {
        await open(page, 'index.html');
        await page.locator('[data-role="Admin"]').click();
        await page.locator('#login-email').fill('USER@app.com');
        await page.locator('#login-password').fill('user123');
        await page.locator('#login-form [type=submit]').click();
        await page.waitForURL(/dashboard/);
        await expect(page.getByRole('link', { name: 'Quiz' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Users' })).toHaveCount(0);
    });

    test('wrong passwords and inactive accounts are refused', async ({ page }) => {
        await open(page, 'index.html');
        await page.locator('[data-role="Student"]').click();
        for (const [email, password, message] of [
            ['user@app.com', 'wrong', 'Invalid email or password'],
            ['alex.t@app.com', 'user123', 'inactive'],
        ]) {
            await page.locator('#login-email').fill(email);
            await page.locator('#login-password').fill(password);
            await page.locator('#login-form [type=submit]').click();
            await expect(page.locator('#auth-error')).toContainText(message);
        }
    });
});

test.describe('sign-up', () => {
    test('creates an account that can log in again', async ({ page }) => {
        await signUp(page, 'Student');
        await page.waitForURL(/dashboard/);
        await page.locator('#logout-btn').click();
        await page.locator('[data-role="Student"]').click();
        await page.locator('#login-email').fill('ada@example.com');
        await page.locator('#login-password').fill('secret12');
        await page.locator('#login-form [type=submit]').click();
        await page.waitForURL(/dashboard/);
    });

    test('rejects mismatched passwords and used emails', async ({ page }) => {
        await signUp(page, 'Student', { confirm: 'different' });
        await expect(page.locator('#auth-error')).toContainText('do not match');
        await signUp(page, 'Student', { email: 'user@app.com' });
        await expect(page.locator('#auth-error')).toContainText('already exists');
    });

    test('is not offered for Admin accounts', async ({ page }) => {
        await open(page, 'index.html');
        await page.locator('[data-role="Admin"]').click();
        await expect(page.locator('#toggle-btn')).toBeHidden();
    });
});

test('a student enrolls and submits, and the professor grades it', async ({ page }) => {
    await signUp(page, 'Student');
    await page.waitForURL(/dashboard/);
    await open(page, 'courses.html');
    await page.locator('.course-card', { hasText: 'CS101' }).click();
    await page.locator('#modal-enroll').click();
    await page.locator('#modal-course-assignments > div', { hasText: 'Midterm Project' }).getByRole('button').click();
    await expect(page.locator('#modal-course-assignments')).toContainText('Submitted');
    await page.locator('#close-modal').click();
    await page.locator('#logout-btn').click();

    await loginAs(page, 'Professor');
    await open(page, 'submissions.html');
    const row = rows(page).filter({ hasText: 'Ada Lovelace' });
    await row.getByRole('button', { name: 'Grade' }).click();
    // A new submission must not show the previous student's marks
    await expect(page.locator('[name=grade]')).toHaveValue('');
    await page.locator('[name=grade]').fill('0');
    await page.locator('#crudForm [type=submit]').click();
    await expect(row).toContainText('Graded');
    await expect(row.locator('td').nth(3)).toHaveText('0');
});

test.describe('quiz', () => {
    test('scores answers, saves the result and explains mistakes', async ({ page }) => {
        await loginAs(page, 'Student');
        await open(page, 'quiz.html');
        await page.locator('[data-subject="physics"]').click();
        await page.locator('[data-option="2"]').click();
        await page.locator('#next-question').click();
        await page.locator('[data-option="1"]').click();
        await page.locator('#next-question').click();
        await expect(page.locator('#final-score')).toHaveText('50%');
        await page.locator('#review-answers').click();
        await expect(page.locator('#answer-review')).toContainText('299,792,458 m/s');
        await page.reload();
        await expect(page.locator('#quiz-history > div', { hasText: 'Physics' })).toContainText('50%');
    });

    test('going back changes an answer instead of scoring twice', async ({ page }) => {
        await loginAs(page, 'Student');
        await open(page, 'quiz.html');
        await page.locator('[data-subject="physics"]').click();
        await page.locator('[data-option="2"]').click();
        await page.locator('#next-question').click();
        await page.locator('#prev-question').click();
        await page.locator('[data-option="0"]').click();
        await page.locator('#next-question').click();
        await page.locator('#skip-question').click();
        await expect(page.locator('#final-score')).toHaveText('0%');
    });

    test('ends by itself when time runs out', async ({ page }) => {
        await page.clock.install();
        await loginAs(page, 'Student');
        await open(page, 'quiz.html');
        await page.locator('[data-subject="physics"]').click();
        await page.clock.runFor(301_000);
        await expect(page.locator('#quiz-results')).toBeVisible();
        await expect(page.locator('#quiz-history > div', { hasText: 'Physics' })).toContainText(/Quizzes Taken\s*1\s/);
    });
});

test.describe('management tables', () => {
    test('create, edit, search and delete a user', async ({ page }) => {
        await loginAs(page, 'Admin');
        await open(page, 'users.html');
        await page.getByRole('button', { name: 'Create User' }).click();
        await page.locator('[name=name]').fill('<img src=x onerror="throw 1">');
        await page.locator('[name=email]').fill('zed@example.com');
        await page.locator('[name=password]').fill('secret12');
        await page.locator('#crudForm [type=submit]').click();
        await page.locator('#searchInput').fill('zed@');
        await expect(rows(page)).toHaveCount(1);
        await expect(rows(page)).toContainText('<img src=x'); // shown as text, not run

        await page.getByRole('button', { name: 'Edit' }).click();
        await page.locator('[name=name]').fill('Zed');
        await page.locator('#crudForm [type=submit]').click();
        await expect(rows(page)).toContainText('Zed');

        await rows(page).getByRole('button', { name: 'Delete' }).click();
        await page.locator('#deleteModal').getByRole('button', { name: 'Delete' }).click();
        await expect(rows(page)).toContainText('No results found');
    });

    test('searching users does not reveal passwords', async ({ page }) => {
        await loginAs(page, 'Admin');
        await open(page, 'users.html');
        await page.locator('#searchInput').fill('admin123');
        await expect(rows(page)).toContainText('No results found');
    });

    test('administrators cannot delete themselves', async ({ page }) => {
        await loginAs(page, 'Admin');
        await open(page, 'users.html');
        await rows(page).filter({ hasText: 'admin@app.com' }).getByRole('button', { name: 'Delete' }).click();
        await expect(page.locator('#deleteModal')).toBeHidden();
    });

    test('editing a course keeps its enrolled count', async ({ page }) => {
        await loginAs(page, 'Professor');
        await open(page, 'courses-manage.html');
        const row = rows(page).filter({ hasText: 'CS101' });
        await row.getByRole('button', { name: 'Edit' }).click();
        await page.locator('[name=capacity]').fill('40');
        await page.locator('#crudForm [type=submit]').click();
        await expect(row).toContainText('40');
        await expect(row).toContainText('25');
    });

    test('professors see only their own courses', async ({ page }) => {
        await loginAs(page, 'Professor');
        await open(page, 'courses-manage.html');
        await expect(rows(page)).toHaveCount(4);
        await expect(page.locator('#tableContainer')).not.toContainText('PHY101');
    });

    test('actions are recorded in the logs', async ({ page }) => {
        await loginAs(page, 'Admin');
        await open(page, 'logs.html');
        await expect(rows(page).first()).toContainText('admin@app.com');
        await expect(rows(page).first()).toContainText('Login');
    });
});

test('switching language translates every page and back again', async ({ page }) => {
    await loginAs(page, 'Admin');
    await open(page, 'users.html');
    await page.locator('#lang-selector').selectOption('fr');
    await expect(page.locator('h1')).toHaveText('Gestion des utilisateurs');
    await page.locator('#lang-selector').selectOption('ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await page.locator('#lang-selector').selectOption('en');
    await expect(page.locator('h1')).toHaveText('Users Management');
});

test('the menu works on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await loginAs(page, 'Professor');
    await open(page, 'students.html');
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.getByRole('link', { name: 'Resources' }).click();
    await expect(page).toHaveURL(/resources/);
});

test('the profile shows the signed-in student', async ({ page }) => {
    await loginAs(page, 'Student');
    await open(page, 'profile.html');
    await expect(page.locator('#profile-name')).toHaveText('John Student');
    // CS101 (3 credits, A) and MATH201 (4 credits, A-): (12 + 14.8) / 7
    await expect(page.locator('#projected-gpa')).toHaveText('3.83');
    await page.locator('#gpa-inputs select').nth(1).selectOption('C');
    await expect(page.locator('#projected-gpa')).toHaveText('2.86');
});
