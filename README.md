# 🚗 Drive Nest – Vehicle Rental Platform

A full-stack vehicle rental web app: browse vehicles, book by date, pay (demo payment), and manage everything from admin/owner dashboards.

**Tech stack:** React.js (Vite, React Router) · Node.js + Express.js · MySQL · JWT authentication · bcrypt password hashing


Live at : https://kumar-kanike.github.io/Drivenest/


## Project structure
```

Drivenest/
├── backend/                 Node.js + Express REST API
│   ├── server.js            App entry point (also serves the built website)
│   ├── config/database.js   MySQL connection pool (reads .env)
│   ├── middleware/auth.js   JWT login check + admin-only check
│   ├── routes/              auth, vehicles, bookings, payments, analytics
│   ├── scripts/setup-db.js  Creates tables, triggers and sample data
│   └── .env.example         Copy to .env and fill in
├── database/
│   ├── schema.sql           5 tables (users, vehicles, bookings, payments, reviews)
│   ├── triggers.sql         2 triggers that keep vehicle ratings updated
│   └── seed.sql             Sample users, vehicles, bookings
├── frontend/                React app (Vite)
│   └── src/ (pages, components, api.js, auth.jsx, demo.js = browser-only demo backend)
├── .github/workflows/       Auto-deploy to GitHub Pages
├── docs/                    Project report (LaTeX) and synopsis PDF
├── package.json             Root scripts (build / start / db:setup)
└── render.yaml              One-click deploy blueprint for Render
```

## Run on your computer

**You need:** Node.js 18+ and MySQL 8 (running).

1. **Backend settings** – in the `backend` folder, copy `.env.example` to `.env` and put your MySQL password in `DB_PASSWORD` (set `JWT_SECRET` to any long text).
2. **Install and create the database** (from the project root):
   ```
   npm run install:all
   npm run db:setup
   ```
   `db:setup` creates the `drive_nest` database, tables, triggers and sample data. It is safe to run again.
3. **Start the backend** (terminal 1): `npm run dev:backend`
4. **Start the website** (terminal 2): `npm run dev:frontend`
5. Open **http://localhost:8000**

| Role | Email | Password |
|---|---|---|
| Admin | admin@drivenest.com | admin123 |
| Customer | john.doe@email.com | user123 |

Admin pages: `/admin` (manage vehicles and bookings) and `/owner` (revenue and category dashboard). Both are open only to admin accounts.

## Deploy (website + API on one server)

`npm run build` builds the React app, and the Express server then serves it together with the API. So you deploy **one web service + one MySQL database**.

1. Push this project to a **GitHub** repository (`.env` is git-ignored, so your secrets stay private).
2. Create a **MySQL database** on any host that gives you a connection URL, for example Railway or Aiven. Copy the URL, which looks like `mysql://user:password@host:3306/dbname`. Check each host's current free plan and make sure it supports triggers.
3. On **Render**: New → Web Service → connect your repo. Settings:
   - Build command: `npm run build && npm run db:setup`
   - Start command: `npm start`
   - Environment variables: `DATABASE_URL` (your URL), `DB_SSL=true` (if your host needs SSL), `JWT_SECRET` (long random text), `JWT_EXPIRES_IN=7d`
   (`render.yaml` already contains these settings if you use a Blueprint.)
4. Deploy. The build creates the tables and sample data automatically. Open your Render URL, and `/api/health` should show `"database":"connected"`.

**Before sharing the live link:** log in as admin and change the sample passwords, or delete the sample accounts in the database.

**Hosting the website and API on different domains** (for example Vercel + Render): set `VITE_API_URL=https://your-api.onrender.com/api` when building the frontend and `CORS_ORIGIN=https://your-site.vercel.app` on the backend. You also need a rewrite rule so page refreshes work. The single-server setup above avoids all of this.

## Publish on GitHub Pages (free)

GitHub Pages can only host static files, so it **cannot run the Node server or MySQL**. This project handles that in two ways:

**A) Demo mode (default, nothing else needed).** The site runs completely in the browser with the sample data, so every page works: browsing, login, booking, payment, dashboard, admin and owner pages. Data is saved only in each visitor's own browser, so it is a live demo, not a real shared database.

**B) Real backend.** Deploy the backend and MySQL as described in the Deploy section above, then tell GitHub Pages where it is (see step 5).

Steps:
1. Create a GitHub repository and push this project to the `main` branch.
2. In the repository go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. The workflow in `.github/workflows/deploy-pages.yml` runs on every push. Open the **Actions** tab and wait for it to turn green.
4. Your site is live at `https://<your-username>.github.io/<repo-name>/`. In demo mode log in with `admin@drivenest.com` / `admin123` or `john.doe@email.com` / `user123`.
5. *(Optional, for the real backend)* In **Settings → Secrets and variables → Actions → Variables**, add a variable named `API_URL` with your backend address ending in `/api` (for example `https://drive-nest.onrender.com/api`). On the backend set `CORS_ORIGIN=https://<your-username>.github.io`. Push again, and the site now uses your real MySQL data.

Test the Pages build on your own computer: `cd frontend`, then `VITE_BASE=/ VITE_ROUTER=hash VITE_DEMO=true npm run build`, then `npm run preview`.

## Troubleshooting

| Problem | Fix |
|---|---|
| `Database connection failed` | Wrong `DB_PASSWORD`/`DATABASE_URL`, or MySQL isn't running |
| Website loads but vehicles are empty | Run `npm run db:setup`, and make sure the backend is running |
| `npm run db:setup` says access denied | Check `DB_USER` and `DB_PASSWORD` in `backend/.env` |
| Blank page after deploy | Make sure the build command is `npm run build ...` so `frontend/dist` exists |

## API summary

`/api/auth` (register, login, profile) · `/api/vehicles` (list with filters, details, admin add/edit/delete) · `/api/bookings` (create, mine, cancel, admin list) · `/api/payments` (process, by booking) · `/api/analytics` (admin only) · `/api/health`

## License

MIT
