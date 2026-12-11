# Lavio — Personal Finance Tracker

A web app for tracking income and expenses: accounts (including shared ones), categories, transactions and a monthly overview of your finances.

> **Status:** in development, not deployed yet.

<!-- After deployment replace with: **Live demo:** https://your-domain.com -->

![Home page](src/assets/main.png)

## Features

- **Authentication:** sign up, email verification, log in, password reset and change
- **Accounts:** create and edit accounts, pick an icon, view account details
- **Shared accounts:** invite other users and manage invitations
- **Categories** for income and expenses with custom icons
- **Transactions:** add, edit and delete; filter by date, account and category; pagination
- **Overview:** monthly stats and recent transactions on the home page
- **Settings:** personal data, password, preferences

## Tech Stack

- **React 19** + **TypeScript**, built with **Vite** (with React Compiler)
- **React Router** for routing
- **TanStack Query** for data fetching and caching, **Axios** as the HTTP client
- **Zustand** for session state
- **React Hook Form** + **Zod** for forms and validation
- **Tailwind CSS 4**, **shadcn** / **Base UI** and **lucide-react** for the UI
- **date-fns** and **react-day-picker** for dates

## Getting Started

You need **Node.js 20+** and a running backend API.
<!-- Add a link to the backend repository if it is public -->

```bash
git clone https://github.com/NataliiaRosol/MoneyTrackerLavio.git
cd MoneyTrackerLavio
npm install
cp .env.example .env   # set the API URL
npm run dev
```

The app will be available at http://localhost:5173.

### Environment Variables

| Variable       | Description                 | Example                     |
| -------------- | --------------------------- | --------------------------- |
| `VITE_API_URL` | Base URL of the backend API | `http://localhost:3000/api` |

## Scripts

| Command           | Description                                      |
| ----------------- | ------------------------------------------------ |
| `npm run dev`     | Start the dev server with hot reload             |
| `npm run build`   | Type-check and build for production into `dist/` |
| `npm run preview` | Preview the production build locally             |
| `npm run lint`    | Lint the code with ESLint                        |

## Project Structure

```
src/
├── pages/       # pages (routes); auth/ contains the authentication pages
├── widgets/     # large UI blocks: header, sidebar, overview, transactions
├── features/    # domain logic: auth, accounts, categories, transactions, settings
│                #   *.api.ts — API requests, *.hooks.ts — TanStack Query hooks
├── shared/      # reusable code: API client, UI components, icons, config
└── lib/         # utilities (formatting, hooks)
```

## Author

Nataliia Rosol — [GitHub](https://github.com/NataliiaRosol)
