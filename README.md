# UniMaster

[![Tests](https://github.com/Wassim420/UniMaster/actions/workflows/tests.yml/badge.svg)](https://github.com/Wassim420/UniMaster/actions/workflows/tests.yml)

A university management system with separate spaces for students, professors,
administrators and direction, in English, French and Arabic.

![Student dashboard](docs/screenshots/dashboard.png)

| Courses | Quiz | Users | Arabic and dark mode |
| --- | --- | --- | --- |
| ![Courses](docs/screenshots/courses.png) | ![Quiz](docs/screenshots/quiz.png) | ![Users](docs/screenshots/users.png) | ![Arabic](docs/screenshots/arabic-dark.png) |

## Features

- **Students** enroll in courses, submit assignments, take timed quizzes and follow their GPA
- **Professors** manage their courses, assignments and resources, and grade submissions
- **Administrators** manage users and courses, and read the activity log
- **Direction** sees revenue, enrollment and results by department
- Three languages with right-to-left Arabic, dark mode and CSV export

## Project status

The repository has two parts that work on their own and **are not connected yet**:

| Part | What it is | Data |
| --- | --- | --- |
| `frontend/` | The website, a complete demo that needs no server | Saved in your browser |
| `backend/` | A REST API with authentication, courses and quizzes | PostgreSQL |

- The website's accounts are for demonstration only. Passwords stay in the browser unencrypted, so do not use a real one.
- The assistant on the dashboard gives scripted answers. The API has real OpenAI routes, which need a key.
- The figures shown to Direction are sample data.
- Next step: replace the browser storage in `DataManager.js` with calls to the API.

## Run the website

Requires Node.js 18 or newer.

```bash
git clone https://github.com/Wassim420/UniMaster.git
cd UniMaster/frontend
npm install
npm start
```

Open http://localhost:3000, choose a role and press **Try the demo account**.

After changing Tailwind classes, run `npm run build:css`.

## Run the API

Requires PostgreSQL. Create a database called `unimaster_db`, then:

```bash
cd backend
npm install
cp .env.example .env      # Windows: copy .env.example .env
```

Set `DB_PASSWORD` in `.env`, then:

```bash
npm run db:migrate
npm run db:seed
npm run dev
```

The API runs on http://localhost:5000. The demo accounts are `admin@unimaster.test`,
`teacher@unimaster.test` and `student@unimaster.test`, all with the password `Password123`.

With Docker, `docker compose up --build` in the main folder starts the database, the API and the website.

### Main routes

All routes start with `/api` and, except register, login, refresh and health, need an
`Authorization: Bearer <token>` header.

| Route | Purpose |
| --- | --- |
| `POST /auth/register`, `/auth/login`, `/auth/refresh` | Accounts and tokens |
| `GET /courses`, `POST /courses/:id/enroll` | Catalog and enrollment |
| `GET, POST /courses/:id/materials`, `/courses/:id/assignments` | Course content |
| `POST /quizzes/:id/start`, `/quizzes/attempts/:id/submit` | Taking a quiz |
| `GET /admin/users`, `/admin/analytics` | Administration |
| `POST /ai/chat`, `/ai/summarize`, `/ai/generate-quiz` | OpenAI features |

## Tests

```bash
cd frontend
npx playwright install chromium
npm test                  # browser tests

cd ../backend
npm test                  # API tests, need an empty database called unimaster_test
```

The API tests erase everything in `unimaster_test`.

## Project structure

```text
UniMaster/
├── frontend/
│   ├── *.html            One file per page
│   ├── js/pages/         Code for each page
│   ├── js/               Shared code: data, login, languages, theme, tables
│   ├── css/              Tailwind build and custom styles
│   └── tests/            Browser tests
├── backend/
│   ├── migrations/       Database tables
│   ├── seeds/            Demo data
│   ├── src/              Routes, controllers, models, middleware
│   └── tests/            API tests
├── docs/screenshots/
└── docker-compose.yml
```

**Built with:** JavaScript, Tailwind CSS, Node.js, Express, PostgreSQL, Objection.js, Jest and Playwright.
