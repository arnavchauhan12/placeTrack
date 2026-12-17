# PlaceTrack

A full-stack college placement tracking and interview experience platform that centralizes recruitment information, placement analytics and student experiences.

[Live application](https://place-track-one.vercel.app) · [Backend API](https://placetrack-api-i7uv.onrender.com)

## Overview

PlaceTrack helps students discover company visits, compare advertised compensation, understand recruitment processes and learn from moderated interview experiences. Administrators manage placement records and review student submissions. Students can browse and submit experiences without creating an account.

The initial dataset contains 254 placement drives across 188 companies, with a highest advertised CTC of ₹54 LPA. Advertised compensation is not a measure of actual placement outcomes. Missing or unverified stipend information is withheld rather than estimated.

## Features

- Search, filter and sort placement drives by company, batch, location, CTC and status.
- Browse company profiles and detailed recruitment information.
- Compare up to three placement opportunities side by side.
- Explore compensation distributions, monthly recruitment trends and company statistics.
- Submit interview experiences without student registration; publication requires admin approval.
- Manage placement records, company creation, data review and experience moderation through an authenticated admin dashboard.
- Retrieve placement listings using server-side pagination and MongoDB compound indexes.

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Axios, Recharts, CSS |
| Backend | Node.js, Express, REST APIs |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt, HTTP-only cookies |
| Security | Helmet, CORS, origin checks, express-validator, rate limiting |
| Deployment | Vercel, Render, GitHub |

## Architecture

```mermaid
flowchart TD
    U[Students and administrators] --> F[React frontend on Vercel]
    F --> P[Same-origin API rewrite]
    P --> B[Express API on Render]
    B --> M[Authentication and validation middleware]
    M --> C[Controllers and Mongoose models]
    C --> D[(MongoDB Atlas)]
```

Vercel serves the frontend and forwards `/api/*` requests to Render. The backend handles authentication, validation, business logic and database access. The browser does not connect directly to MongoDB.

## Performance benchmarks

Measured locally against the Atlas-backed development API using 254 placement records, 15 sequential measured requests and two warm-up requests per endpoint.

| Metric | Full response | Paginated response | Reduction |
|---|---:|---:|---:|
| Average latency (final run) | 519.78 ms | 111.41 ms | 78.57% |
| JSON response size | 172.49 KiB | 8.25 KiB | 95.22% |
| Records returned | 254 | 12 | 95.28% |

The first-page database query examined 254 documents before compound indexing and 12 afterward (95.28% reduction). All seven tested final query plans used indexes without collection scans or blocking sorts. All 150 measured requests across ten endpoints succeeded in the final run.

These are development measurements, not production load-test results. Network conditions and caching can affect latency. The database explain results cover the primary retrieval queries, not every database operation in each API request.

## Project structure

```text
PlaceTrack/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   ├── .env.example
│   ├── package.json
│   └── vercel.json
└── README.md
```

## Local setup

Prerequisites: Node.js 22 or a compatible newer version, npm, Git and a MongoDB database.

Clone your repository and open its root directory. In a terminal:

```bash
cd backend
npm ci
```

Copy `backend/.env.example` to `backend/.env` and configure:

```dotenv
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Use a separate development database when testing. Start the backend:

```bash
npm run dev
```

In a second terminal, from the repository root:

```bash
cd frontend
npm ci
```

Copy `frontend/.env.example` to `frontend/.env`:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

```bash
npm run dev
```

Open http://localhost:5173. A fresh database starts without the imported placement records. The original dataset and database backups are intentionally excluded from the repository.

For a new development admin, configure `ADMIN_EMAIL` and `ADMIN_PASSWORD` locally (at least 12 characters, at most 72 bytes), then run `node scripts/createAdmin.js` from `backend`. Remove the temporary password variable afterward. Never commit credentials.

## API overview

| Method | Route | Access |
|---|---|---|
| GET | `/api/placements` | Public |
| GET | `/api/placements/batches` | Public |
| GET | `/api/placements/:id` | Public |
| GET | `/api/companies` | Public |
| GET | `/api/companies/:id` | Public |
| GET | `/api/analytics` | Public |
| GET | `/api/experiences` | Public, approved only |
| POST | `/api/experiences` | Public, pending moderation |
| POST | `/api/auth/login` | Public, origin checked |
| GET | `/api/auth/me` | Admin |
| POST | `/api/auth/logout` | Origin checked |
| GET | `/api/admin/stats` | Admin |
| POST | `/api/admin/companies` | Admin |
| POST | `/api/admin/placements` | Admin |
| PATCH / DELETE | `/api/admin/placements/:id` | Admin |
| GET | `/api/admin/placements/review` | Admin |
| GET | `/api/admin/experiences` | Admin |
| PATCH | `/api/admin/experiences/:id/approve` | Admin |
| PATCH | `/api/admin/experiences/:id/reject` | Admin |

Example paginated request:

```http
GET /api/placements?batch=2027&page=1&limit=12&sort=ctc_high
```

Admin mutations require a valid authentication cookie and the configured client origin. Public placement responses exclude internal import keys, raw stipend values and review notes. Public experience responses exclude student emails and mask anonymous student names.

## Security and limitations

Implemented controls include password hashing, signed JWTs, HTTP-only cookies with production Secure settings, origin checks, request validation, rate limiting and moderated submissions. Extended security testing has not been completed. Legacy unpaginated endpoints remain available for compatibility. Public submissions are moderated but student identities are not independently verified.

## Deployment

- Render: backend root `backend`, build `npm ci --omit=dev`, start `npm start`.
- Vercel: frontend root `frontend`, build `npm run build`, output `dist`.
- Configure production secrets only on Render, set `NODE_ENV=production` and `CLIENT_URL` to the actual frontend origin.
- The frontend rewrite forwards API requests to Render and supports React Router navigation.

Free hosting may introduce cold-start delays.

## Future improvements

- Concurrent load testing and expanded automated security tests.
- Cursor-based pagination for larger datasets.
- Verified placement data updates and improved analytics aggregation.
- Stronger session revocation and submission abuse prevention.

## Author

Arnav Chauhan
