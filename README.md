# FinSight — Financial Health & Alert Aggregator

> A full-stack BFSI/Fintech dashboard built with Node.js, Express, React, and Redux Toolkit.  
> Live Financial Health Scoring · Multi-source Price Feeds · Smart Threshold Alerts

[![Node.js](https://img.shields.io/badge/Node.js-20.x-green?logo=node.js)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-blue?logo=react)](https://react.dev)
[![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2.x-purple?logo=redux)](https://redux-toolkit.js.org)
[![Express](https://img.shields.io/badge/Express-4.x-black?logo=express)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green?logo=mongodb)](https://mongodb.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## Live Demo

| Service | URL |
|---|---|
| Frontend (Vercel) | `https://finsight.vercel.app` |
| API (Railway) | `https://finsight-api.up.railway.app` |
| API Health check | `GET /health` |

---

## Table of Contents

- [What is FinSight?](#what-is-finsight)
- [Features](#features)
- [Project Structure](#project-structure)
- [Architecture Overview](#architecture-overview)
- [Tech Stack](#tech-stack)
- [Key Design Decisions](#key-design-decisions)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Deployment](#deployment)
- [Course Concepts Map](#course-concepts-map)
- [Author](#author)

---

## What is FinSight?

FinSight is a personal financial health monitoring platform. Users register, build a portfolio of equities, crypto, and mutual funds, and the system:

- Fetches **live prices** from multiple data sources simultaneously
- Calculates a **Financial Health Score** (0–100) based on diversification, risk balance, and performance
- Runs a **scheduled cron job** every 15 minutes to evaluate alert conditions
- Dispatches **multi-channel notifications** (email, SMS, webhook) when thresholds are breached

FinSight was built as a capstone project for the Airtribe AI-First Backend Developer course, applying concepts from Sessions 1–8 in a single production-style codebase.

---

## Features

- **Auth** — JWT-based register/login with access token + refresh token rotation
- **Portfolio management** — Add/remove assets; current prices fetched on every load
- **Financial Health Score** — Algorithmic composite score with a breakdown gauge in the UI
- **Multi-source market data** — Three independent data sources fetched in parallel using `Promise.allSettled`
- **Smart alerts** — Configurable threshold rules; evaluated every 15 minutes via `node-cron`
- **Multi-channel notifications** — Email, SMS, and webhook dispatch via `Promise.all`
- **Closure-based rate limiter** — Per-IP request throttling without any external library
- **Layered architecture** — Routes → Controllers → Services → Models; zero Express imports in services
- **RTK Query** — Cache-aware data fetching with automatic invalidation on mutations

---

## Project Structure

```
finsight/                           ← monorepo root
│
├── finsight-api/                   ← Node.js / Express backend
│   ├── src/
│   │   ├── app.js                  ← Express app setup, middleware chain, boot
│   │   ├── config/
│   │   │   ├── env.js              ← Centralised environment variable loading
│   │   │   └── db.js               ← MongoDB connection with reconnect handling
│   │   │
│   │   ├── models/                 ← Mongoose schemas (data shape only)
│   │   │   ├── user.model.js       ← User + bcrypt pre-save hook
│   │   │   ├── portfolio.model.js  ← Portfolio with nested asset sub-documents + virtuals
│   │   │   └── alert.model.js      ← Alert rules with trigger tracking
│   │   │
│   │   ├── services/               ← All business logic lives here (no req/res)
│   │   │   ├── auth.service.js     ← Register, login, JWT generation
│   │   │   ├── portfolio.service.js← Get portfolio, add/remove assets, call health score
│   │   │   ├── healthScore.service.js ← Scoring algorithm (diversification × risk × perf)
│   │   │   ├── marketData.service.js  ← Promise.allSettled multi-source price fetch
│   │   │   └── notification.service.js ← Promise.all multi-channel alert dispatch
│   │   │
│   │   ├── controllers/            ← Thin HTTP layer; orchestrates services only
│   │   │   ├── auth.controller.js
│   │   │   ├── portfolio.controller.js
│   │   │   ├── market.controller.js
│   │   │   └── alerts.controller.js
│   │   │
│   │   ├── routes/
│   │   │   └── v1/
│   │   │       └── index.js        ← All v1 routes; asyncWrapper applied per route
│   │   │
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.js      ← JWT verify, attaches req.user
│   │   │   ├── rateLimiter.middleware.js ← Closure-based per-IP rate limiter
│   │   │   └── errorHandler.middleware.js ← 4-param global error handler
│   │   │
│   │   ├── jobs/
│   │   │   └── portfolioHealthCheck.job.js ← node-cron, runs every 15 min
│   │   │
│   │   └── utils/
│   │       ├── asyncWrapper.js     ← DRY: wraps async handlers, passes errors to next()
│   │       ├── apiResponse.js      ← Standardised JSON response shape
│   │       └── logger.js           ← Winston logger (JSON in prod, coloured in dev)
│   │
│   ├── .env.example
│   ├── .nvmrc                      ← Pins Node 20
│   ├── .gitignore
│   └── package.json
│
├── finsight-frontend/              ← React 18 + Vite frontend
│   ├── src/
│   │   ├── main.jsx                ← React entry point, Router, Provider, Toaster
│   │   ├── index.css               ← Tailwind base + custom component classes
│   │   │
│   │   ├── app/
│   │   │   └── store.js            ← Redux store (RTK Query reducers + middlewares)
│   │   │
│   │   ├── features/               ← Feature slices and RTK Query API definitions
│   │   │   ├── auth/
│   │   │   │   ├── authSlice.js    ← User state, setCredentials, logout
│   │   │   │   └── authApi.js      ← RTK Query: register, login, getMe
│   │   │   ├── portfolio/
│   │   │   │   └── portfolioApi.js ← RTK Query: getPortfolio, addAsset, removeAsset, healthScore
│   │   │   ├── market/
│   │   │   │   └── marketApi.js    ← RTK Query: getPrices, getSymbols
│   │   │   └── alerts/
│   │   │       └── alertsApi.js    ← RTK Query: CRUD + toggle for alert rules
│   │   │
│   │   ├── pages/
│   │   │   ├── Landing.jsx         ← Public landing page with feature highlights
│   │   │   ├── Auth.jsx            ← Login + Register (shared AuthCard layout)
│   │   │   ├── Dashboard.jsx       ← Health gauge, metrics, price feed, alert log
│   │   │   ├── Portfolio.jsx       ← Asset table + Add asset modal
│   │   │   ├── Market.jsx          ← Symbol search + PriceCard grid
│   │   │   ├── Alerts.jsx          ← Alert rules table + create form + toggle
│   │   │   └── Settings.jsx        ← Profile, threshold slider, danger zone
│   │   │
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── Sidebar.jsx         ← Nav with active state, user footer, logout
│   │   │   │   ├── DashboardLayout.jsx ← Persistent sidebar + <Outlet />
│   │   │   │   └── ProtectedRoute.jsx  ← Auth guard + PublicRoute redirect
│   │   │   └── ui/
│   │   │       ├── HealthScoreGauge.jsx ← SVG arc gauge + breakdown progress bars
│   │   │       └── index.jsx            ← PriceCard, LoadingSpinner, EmptyState, PageHeader
│   │   │
│   │   ├── hooks/
│   │   │   └── useAuth.js          ← Reads auth state from Redux, exposes handleLogout
│   │   │
│   │   └── utils/
│   │       ├── axiosInstance.js    ← Axios + JWT interceptor + refresh token retry
│   │       └── formatters.js       ← formatCurrency, formatPercent, scoreColor, pnlClass
│   │
│   ├── index.html
│   ├── vite.config.js              ← Vite + dev proxy to :5000
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
│
├── package.json                    ← Root convenience scripts
└── README.md
```

---

## Architecture Overview

```
Browser (React SPA)
        │
        │  HTTPS / JWT Bearer
        ▼
┌──────────────────────────────────────────┐
│            Express API  (:5000)          │
│                                          │
│  rateLimiter → auth.middleware → router  │
│                                          │
│  Route → Controller → Service → Model   │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │  marketData.service                │  │
│  │  Promise.allSettled([A, B, C])     │  │
│  │  → merge best prices               │  │
│  └────────────────────────────────────┘  │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │  notification.service              │  │
│  │  Promise.all([email, sms, webhook])│  │
│  └────────────────────────────────────┘  │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │  node-cron (every 15 min)          │  │
│  │  → fetch prices → check alerts     │  │
│  │  → dispatch notifications          │  │
│  └────────────────────────────────────┘  │
└──────────────────────────────────────────┘
        │
        │  Mongoose ODM
        ▼
  MongoDB Atlas (users, portfolios, alerts)
```

---

## Tech Stack

### Backend

| Layer | Technology | Why |
|---|---|---|
| Runtime | Node.js 20 LTS | Course foundation; async I/O model |
| Framework | Express 4 | Lightweight, unopinionated, middleware chain |
| Database | MongoDB + Mongoose | Schema flexibility; nested asset documents |
| Auth | jsonwebtoken + bcryptjs | Stateless JWT; REST-compliant |
| Scheduler | node-cron | Production-safe cron expressions |
| Logger | Winston | Structured JSON logs in production |
| Security | Helmet + CORS | Standard Express hardening |
| Dev | Nodemon + ESLint | DX tooling (devDependencies only) |

### Frontend

| Layer | Technology | Why |
|---|---|---|
| Framework | React 18 + Vite | Fast dev server, modern JSX transform |
| State | Redux Toolkit + RTK Query | Expertise showcase; cache-aware mutations |
| Routing | React Router v6 | Nested routes, outlet layout pattern |
| Styling | Tailwind CSS | Utility-first; consistent design system |
| HTTP | Axios | Interceptor-based JWT refresh pattern |
| Charts | Recharts | React-native SVG charts |
| Toasts | react-hot-toast | Lightweight notification feedback |
| Hosting | Vercel | GitHub-integrated, free tier |

---

## Key Design Decisions

### 1. `Promise.allSettled` for market data (not `Promise.all`)

```js
// services/marketData.service.js
const results = await Promise.allSettled([
  fetchFromSourceA(symbols),
  fetchFromSourceB(symbols),
  fetchFromSourceC(symbols),
]);
```

`Promise.all` would fail the entire request if any single data source was down.
`Promise.allSettled` returns results for all sources regardless of failure —
partial prices are always better than no prices in a financial dashboard.

### 2. `Promise.all` for notifications (not `Promise.allSettled`)

```js
// services/notification.service.js
await Promise.all([sendEmail(), sendSMS(), triggerWebhook()]);
```

The opposite decision: alert notifications must either all succeed or we know
exactly which channel failed. A silent partial notification is worse than a
thrown error that gets logged and retried.

### 3. Closure-based rate limiter

```js
// middlewares/rateLimiter.middleware.js
const rateLimiter = (maxRequests, windowMs) => {
  const requestCounts = new Map(); // closed over — persists across requests
  return (req, res, next) => { ... };
};
```

Demonstrates the closure pattern from Session 2 in a real production middleware.
No external library (`express-rate-limit`) needed for the core concept.

### 4. `asyncWrapper` — DRY async error handling

```js
// utils/asyncWrapper.js
const asyncWrapper = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
```

Every async route handler is wrapped once. Errors are automatically forwarded
to the global error handler middleware without repetitive `try/catch` in every controller.

### 5. Layered architecture — service layer has zero Express imports

Controllers handle only HTTP (extract from `req`, call service, format `res`).  
Services contain all business logic and are testable without spinning up Express.  
Models contain only schema and data access. This separation maps directly to Sessions 4–5.

### 6. RTK Query cache invalidation

```js
// features/portfolio/portfolioApi.js
addAsset: builder.mutation({
  invalidatesTags: ['Portfolio', 'HealthScore'],
}),
```

Adding an asset automatically invalidates both the portfolio list and the health
score queries — no manual refetch calls needed anywhere in the UI.

---

## Getting Started

### Prerequisites

- Node.js 20+ (use `.nvmrc` with `nvm use`)
- MongoDB (local or Atlas free tier)

### 1. Clone and install

```bash
git clone https://github.com/yourusername/finsight.git
cd finsight
npm run install:all
```

### 2. Configure environment

```bash
# Backend
cp finsight-api/.env.example finsight-api/.env
# Edit finsight-api/.env and set MONGO_URI + JWT secrets

# Frontend
cp finsight-frontend/.env.example finsight-frontend/.env
# VITE_API_BASE_URL=http://localhost:5000/api/v1
```

### 3. Run in development

Open two terminals:

```bash
# Terminal 1 — API
npm run dev:api
# → http://localhost:5000

# Terminal 2 — Frontend
npm run dev:web
# → http://localhost:5173
```

The Vite dev server proxies `/api/*` to `:5000` automatically — no CORS issues locally.

---

## Environment Variables

### Backend (`finsight-api/.env`)

| Variable | Description | Example |
|---|---|---|
| `PORT` | API server port | `5000` |
| `NODE_ENV` | Environment | `development` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/finsight` |
| `JWT_SECRET` | Access token signing secret | `change_this_in_prod` |
| `JWT_EXPIRES_IN` | Access token TTL | `15m` |
| `JWT_REFRESH_SECRET` | Refresh token signing secret | `change_this_too` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token TTL | `7d` |
| `FRONTEND_URL` | CORS allowed origin | `http://localhost:5173` |
| `UV_THREADPOOL_SIZE` | libuv thread pool size | `4` |

### Frontend (`finsight-frontend/.env`)

| Variable | Description | Example |
|---|---|---|
| `VITE_API_BASE_URL` | Backend API base URL | `http://localhost:5000/api/v1` |

---

## API Reference

All endpoints are prefixed `/api/v1`. Protected routes require `Authorization: Bearer <token>`.

### Auth

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/auth/register` | — | Register a new user |
| `POST` | `/auth/login` | — | Login, returns access + refresh tokens |
| `POST` | `/auth/refresh` | — | Rotate access token using refresh token |
| `GET` | `/auth/me` | ✓ | Get current user profile |

### Portfolio

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/portfolio` | ✓ | Get portfolio with live prices |
| `POST` | `/portfolio/asset` | ✓ | Add an asset |
| `DELETE` | `/portfolio/asset/:id` | ✓ | Remove an asset |
| `GET` | `/portfolio/health-score` | ✓ | Calculate financial health score |

### Market

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/market/prices?symbols=INFY,TCS` | ✓ | Fetch prices from all sources |
| `GET` | `/market/symbols` | ✓ | List all available symbols |

### Alerts

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/alerts` | ✓ | List all alert rules |
| `POST` | `/alerts` | ✓ | Create a new alert rule |
| `PATCH` | `/alerts/:id/toggle` | ✓ | Toggle alert active/paused |
| `DELETE` | `/alerts/:id` | ✓ | Delete an alert rule |

### Request/Response shape

```jsonc
// POST /api/v1/auth/login
// Request
{ "email": "gaurav@example.com", "password": "secret123" }

// Response 200
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { "id": "...", "name": "Gaurav Sinha", "email": "gaurav@example.com" },
    "accessToken": "eyJ...",
    "refreshToken": "eyJ..."
  }
}

// POST /api/v1/portfolio/asset
// Request
{
  "symbol": "INFY",
  "name": "Infosys Ltd",
  "category": "equity",
  "quantity": 10,
  "buyPrice": 1480.00
}

// GET /api/v1/portfolio/health-score
// Response 200
{
  "success": true,
  "data": {
    "score": 78,
    "breakdown": {
      "diversification": 85,
      "risk": 72,
      "performance": 77
    },
    "meta": {
      "totalInvested": 248000,
      "totalCurrentValue": 271430,
      "totalPnl": 23430,
      "totalPnlPercent": 9.45
    }
  }
}
```

---

## Deployment

### Backend → Railway

1. Push `finsight-api/` to a GitHub repo (or the monorepo)
2. Create a new Railway project → **Deploy from GitHub**
3. Add environment variables from `.env.example`
4. Railway auto-detects Node.js and runs `npm start`
5. Add a MongoDB plugin (or use MongoDB Atlas and set `MONGO_URI`)
6. Railway provides a public HTTPS URL instantly

### Frontend → Vercel

1. Push `finsight-frontend/` to GitHub
2. Import project in Vercel → select the `finsight-frontend` directory as root
3. Add `VITE_API_BASE_URL=https://your-railway-url.up.railway.app/api/v1`
4. Deploy — Vercel builds with `npm run build` and serves the `dist/` folder

### CORS configuration

In `finsight-api/.env` set `FRONTEND_URL` to your Vercel deployment URL:

```
FRONTEND_URL=https://finsight.vercel.app
```

---

## Course Concepts Map

Every concept from the Airtribe AI-First Backend course is applied in the codebase:

| Session | Concept | Where in code |
|---|---|---|
| Session 1 | JS fundamentals, execution context, `const`/`let` | Used throughout; no `var` anywhere |
| Session 1 | Stack vs Heap, Garbage Collection | `rateLimiter.middleware.js` Map cleanup |
| Session 2 | Closures | `rateLimiter.middleware.js` — `requestCounts` closed over |
| Session 2 | `this` binding, arrow functions | Class methods in Mongoose schema |
| Session 2 | Event Loop | All async operations defer to Event Loop |
| Session 3 | Node.js runtime, libuv | `UV_THREADPOOL_SIZE` env var; DB concurrency |
| Session 3 | npm, `package.json`, `devDependencies` | Nodemon/ESLint in dev only |
| Session 3 | `package-lock.json`, `.nvmrc` | Committed for reproducible installs |
| Session 4 | Express middleware chain | `app.js` — helmet → cors → json → rateLimiter → routes → errorHandler |
| Session 4 | Error-handling middleware (4 params) | `errorHandler.middleware.js` |
| Session 4 | Route ordering | Specific routes defined before parameterised ones |
| Session 5 | Layered architecture | Routes → Controllers → Services → Models |
| Session 5 | DRY principle | `asyncWrapper.js` eliminates try/catch duplication |
| Session 5 | OCP principle | New notification channels added without modifying existing ones |
| Session 5 | CommonJS modules | `require`/`module.exports` throughout backend |
| Session 6 | Database design | MongoDB schema with indexes, virtuals, and sub-documents |
| Session 7 | `Promise.allSettled` | `marketData.service.js` — 3 sources in parallel |
| Session 7 | `Promise.all` | `notification.service.js` — multi-channel dispatch |
| Session 7 | Promise chaining | RTK Query + Axios interceptor chain |
| Session 8 | `async/await` | Every service and controller |
| Session 8 | `process.nextTick` / unhandledRejection | `app.js` global safety net |
| Session 8 | `node-cron` over `setTimeout` | `portfolioHealthCheck.job.js` |
| Session 8 | Async/await error handling | `asyncWrapper` + global `errorHandler` |

---

## Author

**Gaurav Sinha** — Senior Frontend Engineer & Tech Lead  
Airtribe AI-First Backend Developer Cohort 19

- Twitter/X: [@TheDevWhoShips](https://twitter.com/TheDevWhoShips)
- GitHub: [github.com/GAVTIN](https://github.com/GAVTIN)
- LinkedIn: [linkedin.com/in/gaurav-sinha-b9156941](https://www.linkedin.com/in/gaurav-sinha-b9156941/)

---

## Website

![alt text](image-1.png)

# Login

![alt text](image-2.png)

# Register

![alt text](image-3.png)

# Dashboard (Client)

![alt text](image-4.png)

## License

MIT — free to use, modify, and distribute.

---

> *"Built one session at a time."*
