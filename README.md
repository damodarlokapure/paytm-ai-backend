# BizKavach

BizKavach is a prototype merchant-insurance experience for small businesses. It demonstrates a merchant workflow for onboarding, illustrative risk and coverage suggestions, inventory tracking, loss reporting, and claim review.

> **Prototype notice:** This project is for demonstration and evaluation only. Coverage limits, premiums, risk suggestions, document extraction, and claim analysis are illustrative or simulated. The app does not issue insurance, provide financial or legal advice, or connect to a production insurer. Do not enter real personal, financial, or claim information.

## Features

- Merchant onboarding with voice-input support where the browser provides the Web Speech API.
- Illustrative risk assessment and selectable coverage modules.
- Merchant dashboard, purchase-bill capture, and inventory records.
- Claim creation, evidence uploads, claim status and timeline.
- Reviewer queue, claim details, notes, information requests, and outcome workflow.
- Express API with SQLite persistence through Prisma and seeded demonstration data.

## Screens

The React app is served at `/merchant` by default. Main routes include:

| Experience | Route |
| --- | --- |
| Merchant entry | `/merchant` |
| Onboarding | `/merchant/onboarding` |
| Risk assessment | `/merchant/risk-assessment` |
| Customize coverage | `/merchant/coverage` |
| Merchant dashboard | `/merchant/dashboard` |
| Add purchase bill | `/merchant/bills/new` |
| Inventory | `/merchant/inventory` |
| Report a loss | `/merchant/claims/new` |
| Reviewer queue | `/reviewer` |

Static HTML design references are in the [design](design/) directory.

## Tech stack

- React 19, React Router, Vite, Tailwind CSS
- Node.js and Express
- Prisma ORM with SQLite and the better-sqlite3 adapter

## Run locally

### Requirements

- Node.js and npm
- Git

### 1. Install dependencies

```sh
npm install
```

### 2. Configure the environment

Copy `.env.example` to `.env` in the project root. For PowerShell:

```powershell
Copy-Item .env.example .env
```

The local example configures SQLite with `DATABASE_URL="file:./dev.db"`. Change it only if a different local database path is needed. `PORT` and `FRONTEND_URL` are optional; the defaults are `5000` and `http://localhost:3000`.

### 3. Generate the Prisma client and initialize the database

Run these commands from the project root:

```sh
npx prisma generate
npx prisma migrate deploy
npm run db:seed
```

The seed command creates the demo merchant, coverage options, bills, and example claims. It is designed to be rerun against the local demo database.

### 4. Start the app and API

Open two terminals in the project root. In the first:

```sh
npm run server
```

In the second:

```sh
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Vite proxies `/api` and `/uploads` requests to the backend at `http://localhost:5000` by default. The API health check is available at [http://localhost:5000/api/health](http://localhost:5000/api/health).

To use a different backend URL with Vite, set `VITE_API_PROXY_TARGET` before starting the frontend. The frontend also supports `VITE_API_BASE_URL` when the API should be called directly instead of through the Vite proxy.

## Useful commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server on port 3000 |
| `npm run server` | Start the Express API on port 5000 by default |
| `npm run db:seed` | Seed the configured database with demo data |
| `npm run build` | Create the frontend production build in `dist/` |
| `npm run preview` | Preview the production frontend build |
| `npm run lint` | Run the configured TypeScript check |

There is currently no automated test script.

## API overview

The backend exposes these route groups:

- `/api/health`
- `/api/merchant`
- `/api/coverage`
- `/api/bills`
- `/api/inventory`
- `/api/claims`
- `/api/reviewer`

Uploaded bill and claim evidence files are stored locally under `uploads/`. The upload folders and local SQLite database are runtime data and are excluded from Git.

## Project layout

```text
src/                 React app, pages, components, hooks, and API services
server/              Express API, controllers, routes, and services
prisma/              Database schema, migrations, and demo seed script
design/              Static HTML design references
uploads/              Local runtime uploads (not committed)
```

## GitHub and contribution notes

- Never commit `.env`, database files, uploaded files, generated Prisma output, or build artifacts. The root `.gitignore` excludes these; `.env.example` is safe to commit and contains placeholders.
- Keep demo data fictional and do not use production customer or claim data.
- No license is currently included. Add a license before granting reuse rights; GitHub hosting alone does not grant permission to reuse the code.
- Review all changes and run `npm run build` before opening a pull request.

## Brand notice

“Paytm” is a trademark of its respective owner. This independent prototype is not affiliated with, endorsed by, or sponsored by Paytm or any insurer.
