# Qarz-e-Hasna Loan Platform

A full-stack interest-free (Qarz-e-Hasna) microloan application platform. Applicants can browse loan
categories, estimate instalments, register, and submit loan applications with guarantor details.
Admins review, approve, or reject applications from a live dashboard backed by MongoDB.

## Tech stack

**Frontend** — React 18, Vite, React Router v7, Tailwind CSS v4, Framer Motion, `qrcode.react`
**Backend** — Node.js, Express, MongoDB (Mongoose), JWT authentication, bcrypt, express-validator

## Features

- User registration & login with hashed passwords (bcrypt) and JWT-based sessions
- Loan application form with category/subcategory selection, guarantor details, and validation
- Auto-generated application token with a printable slip and QR code
- User dashboard with profile (masked CNIC), pending/approved totals, remaining balance, next due date, application detail with timeline and repayment history
- Admin dashboard reading live application data from MongoDB, with approve/reject actions and mark-repayment-paid recording
- Rotating Quranic verses on riba (interest), with live text/translation from the Al Quran Cloud API
  and audio recitation
- Animated, motion-driven UI (Framer Motion) throughout
- REST API with input validation, centralized error handling, and a `/api/health` endpoint

## Project structure

```
loan-application-main/
├── sAYLANI-MICRO-BACKEND/     # Express + MongoDB API
│   ├── models/                # Mongoose schemas (User, Loan)
│   ├── middleware/             # JWT auth middleware
│   ├── routers/                # Auth & loan routes
│   └── index.js
└── smit_micro_finance/         # React + Vite frontend
    └── src/
        ├── api/                 # Fetch-based API client
        ├── context/             # Auth context (JWT session state)
        ├── components/          # Layout, Navbar, Footer, ProtectedRoute
        └── pages/                # Landing, Login, Register, Loan Application, Admin
```

## Getting started

### 1. Database

You need a MongoDB connection string. The quickest option is a free
[MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) cluster:

1. Create a free cluster and a database user.
2. Allow network access from your IP (or `0.0.0.0/0` for local development).
3. Copy the connection string — it looks like
   `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/qarz_e_hasna`.

Alternatively, install MongoDB locally and use `mongodb://localhost:27017/qarz_e_hasna`.

### 2. Backend

```bash
cd sAYLANI-MICRO-BACKEND
npm install
cp .env.example .env    # then fill in MONGODBURI and JWT_SECRET
npm run dev              # starts on http://localhost:4000
```

Verify it's connected: `curl http://localhost:4000/api/health` should return
`{"status":"ok","database":"connected"}`.

### 3. Frontend

```bash
cd smit_micro_finance
npm install
cp .env.example .env    # defaults to http://localhost:4000/api
npm run dev              # starts on http://localhost:5173
```

### 4. Create an admin user

New registrations default to the `user` role. Instead of editing the database by hand, run the seed
script — it reads `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_CNIC` / `ADMIN_PASSWORD` from your `.env`
(or falls back to defaults) and creates the account, or promotes it if it already exists:

```bash
cd sAYLANI-MICRO-BACKEND
npm run seed:admin
```

Then log in on the site with that email and password to reach `/admin`.

## API overview

| Method | Route                    | Description                          | Auth        |
|--------|---------------------------|---------------------------------------|-------------|
| POST   | `/api/auth/register`      | Create an account                     | —           |
| POST   | `/api/auth/login`         | Log in, receive a JWT                 | —           |
| POST   | `/api/loans`               | Submit a loan application             | User        |
| GET    | `/api/auth/me`             | Own profile, CNIC masked              | User        |
| GET    | `/api/loans/my`            | Own applications + dashboard summary  | User        |
| GET    | `/api/loans/:id`           | Own application detail + timeline     | User/Admin  |
| GET    | `/api/loans`                | List all applications                 | Admin       |
| PUT    | `/api/loans/:id/status`     | Approve/reject an application         | Admin       |
| POST   | `/api/loans/:id/repayments` | Mark a repayment as paid              | Admin       |
| GET    | `/api/health`               | Service & database status             | —           |

## Known limitations / ideas for extension

- Guarantor and supporting-document file uploads are not yet implemented (would need object storage,
  e.g. S3 or Cloudinary).
- No email/SMS notifications on status change.
- No pagination on the admin loan list (fine for demo/portfolio scale).
