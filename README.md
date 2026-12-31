# Target GATE 2028

A beginner-friendly starter website using HTML, CSS, vanilla JavaScript, Node.js, Express and MongoDB Atlas.

## Run locally

1. Install Node.js (LTS).
2. Open this folder in a terminal and run `npm install`.
3. Copy `.env.example` to `.env`.
4. Add your MongoDB Atlas connection string to `MONGODB_URI`.
5. Set a long random `JWT_SECRET`, plus `ADMIN_USERNAME` and `ADMIN_PASSWORD`.
6. Run `npm start`.
7. Open `http://localhost:3000`.

## Main files

- `server.js`: API, MongoDB models, login, question logs, badges, leaderboard and Excel export.
- `public/index.html`: home page.
- `public/login.html`: student registration and login.
- `public/dashboard.html`: student calendar, question tracker and badges.
- `public/leaderboard.html`: daily, weekly and monthly leaderboards.
- `public/admin.html`: admin portal, content editing, feedback and Excel export.
- `public/style.css`: shared visual styling.
- `public/common.js`: shared browser helpers.

## Important setup notes

- The admin account is configured with environment variables; it is not created through public registration.
- Students register with a username, password and one or more target exams.
- Students click a calendar date to record question count, exam, subject and topic.
- A qualifying streak day is a day with at least 10 questions.
- Question logs are additive; students can add multiple entries to a date.
- Excel export creates `Students` and `Question Logs` sheets.
- The supplied syllabus topics were added where provided. Subjects with incomplete topic lists use simple fallback topic options, and BARC starts with a general Physics catalogue.
- Change the Telegram channel URL in `public/index.html` and `public/about.html` to the final Target GATE 2028 channel URL. The exact channel URL was not supplied yet.
- The dashboard's share-progress button currently creates a shareable text summary. A downloadable progress image can be added in a later iteration.
- Admin content editing currently supports the About text, YouTube-series question count and ongoing video information. More admin-editable fields can be added in `server.js` and `admin.html`.

## Before public launch

Review the privacy policy, replace the placeholder Telegram URL, configure HTTPS and strong environment secrets, and test all registration, logging, password and export flows.
