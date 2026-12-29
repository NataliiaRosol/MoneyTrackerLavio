# Lavio — Personal Finance Tracker

[![CI](https://github.com/NataliiaRosol/MoneyTrackerLavio/actions/workflows/ci.yml/badge.svg)](https://github.com/NataliiaRosol/MoneyTrackerLavio/actions/workflows/ci.yml)

A web app for tracking income and expenses across multiple accounts and currencies, on your own or together with other people.

This repository contains the frontend. The REST API lives in [money-tracker-service](https://github.com/NataliiaRosol/money-tracker-service).

**Live demo:** https://money-tracker-lavio.vercel.app/

**Demo account:** click **Try the demo** on the login or sign-up page, no registration needed. The account is shared by all visitors, and its data is reset every day.

Not available in demo mode:

- changing the email or password
- sending, accepting or declining invitations to shared accounts

## Contents

- [Screenshots](#screenshots)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [How it works](#how-it-works)
- [Deployment](#deployment)
- [Contributing](#contributing)

## Screenshots

| Overview                                                                                               | Transactions                                                                                    |
| ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| ![Overview page with balance, income, expenses and recent transactions](docs/screenshots/overview.png) | ![Transactions page with filters and a list of transactions](docs/screenshots/transactions.png) |

**Mobile, dark theme**

<img src="docs/screenshots/mobile-dark-theme.png" alt="Categories page on a phone in the dark theme" width="260">

## Features

- **Accounts:** cards, cash, savings and other accounts in UAH, USD or EUR
- **Shared accounts:** invite people by email as an editor or a viewer, change their role or remove them
- **Transactions:** add, edit and delete; search and filter by period, account, category, type and amount
- **Categories:** separate income and expense categories with custom icons
- **Overview:** total balance in your base currency at National Bank of Ukraine exchange rates, monthly figures and recent transactions
- **Authentication:** sign-up with email verification, login, password reset
- **Interface:** English and Ukrainian, light, dark and system themes, layouts for desktop and mobile

## Tech stack

| Area             | Technology                                    |
| ---------------- | --------------------------------------------- |
| Core             | React 19 (with React Compiler), TypeScript    |
| Build            | Vite 8                                        |
| Routing          | React Router 7                                |
| Server state     | TanStack Query 5, Axios                       |
| Client state     | Zustand                                       |
| Forms            | React Hook Form, Zod                          |
| UI               | Tailwind CSS 4, shadcn, Base UI, Lucide icons |
| Localization     | i18next, react-i18next                        |
| Dates            | date-fns, React DayPicker                     |
| Code quality, CI | ESLint, Prettier, GitHub Actions              |

## Getting started

### Prerequisites

- Node.js 20.19+, 22.13+ or 24+
- npm
- The [backend](https://github.com/NataliiaRosol/money-tracker-service) running locally on port **4000**

### 1. Start the backend

Follow the [backend setup guide](https://github.com/NataliiaRosol/money-tracker-service#getting-started). Set `PORT=4000` in its `.env`: the default is `3000`, but the frontend expects `4000`.

### 2. Start the frontend

```bash
git clone https://github.com/NataliiaRosol/MoneyTrackerLavio.git
cd MoneyTrackerLavio
npm install
npm run dev
```

Open http://localhost:5173. You can register a new user or log in with the test user created by the backend seed script. To use the demo login locally, set `DEMO_ENABLED=true` in the backend `.env`.

### Configuration

The frontend needs no environment variables. It sends requests to `/api` on its own origin, and the Vite dev server proxies them to `http://localhost:4000`. To use another backend address, change `server.proxy` in [vite.config.ts](vite.config.ts).

## Scripts

| Command                | Description                                      |
| ---------------------- | ------------------------------------------------ |
| `npm run dev`          | Start the dev server with hot reload             |
| `npm run build`        | Type-check and build for production into `dist/` |
| `npm run preview`      | Serve the production build locally               |
| `npm run lint`         | Check the code with ESLint                       |
| `npm run lint:fix`     | Fix ESLint problems where possible               |
| `npm run format`       | Format all files with Prettier                   |
| `npm run format:check` | Check formatting without changing files          |

## Project structure

```
src/
├── pages/       # route components; auth/ holds the login and sign-up screens
├── widgets/     # large UI blocks: header, sidebar, overview, transactions
├── features/    # domain logic: accounts, auth, categories, invitations,
│                #   members, rates, settings, transactions
├── shared/
│   ├── api/     # Axios client, session store, query client and keys, errors
│   ├── config/  # navigation items
│   ├── i18n/    # i18next setup and translations (en, uk)
│   ├── icons/   # icon set and images
│   ├── theme/   # light, dark and system theme
│   └── ui/      # reusable UI components
├── lib/         # formatters and general-purpose hooks
├── App.tsx      # routes
└── main.tsx     # entry point
```

Inside a feature, `*.api.ts` holds the requests and their types, `*.hooks.ts` the TanStack Query hooks, and `index.ts` the public exports. The `@/` import alias points to `src/`.

## How it works

- **Session:** the access token is kept only in memory, and the refresh token in an `httpOnly` cookie. On a `401` the client refreshes the token once for all parallel requests and repeats them.
- **Roles:** an owner manages the account and all its transactions, an editor adds transactions and changes only their own, and a viewer can only look.
- **Code splitting:** almost every page is loaded on demand as a separate chunk.
- **Translations:** all interface text lives in [en.json](src/shared/i18n/locales/en.json) and [uk.json](src/shared/i18n/locales/uk.json). Add new keys to both files.

## Deployment

The project is configured for Vercel. [vercel.json](vercel.json) forwards `/api` requests to the backend on Render and serves `index.html` for all other routes. If the backend address changes, update it there.

| Branch | Environment |
| ------ | ----------- |
| `main` | Production  |
| `dev`  | Preview     |

## Contributing

1. Create a branch from `dev`.
2. Before pushing, run the same checks as CI:

   ```bash
   npm run lint && npm run format:check && npm run build
   ```

3. Open a pull request to `dev`.

Commit messages use [Conventional Commits](https://www.conventionalcommits.org/) prefixes, for example `feat: add category icons`.
