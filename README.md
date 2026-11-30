# Automated O'Level Results Verification System

A web-based system that automates O'Level result verification for university admissions, built as a final-year project for the Department of Computer Science, University of Ibadan.

## Overview

Nigerian universities currently verify O'Level results (WAEC, NECO) manually — officers check each scratch-card token one by one against exam-body portals. This system replaces that process with an automated, role-based platform that verifies tokens, checks course eligibility, and flags suspicious submissions in real time.

### Key Features

- **Candidate Portal** — Applicants submit their exam token, type (WAEC/NECO), and application number. The system verifies the token's authenticity and returns subjects and grades instantly.
- **Course Eligibility Checking** — Verified results are automatically checked against the specific O'Level requirements for the candidate's chosen course (compulsory subjects, optional pool, minimum credits).
- **Atomic Token Redemption** — A conditional-write guard ensures each token can only be redeemed once, even under concurrent submissions.
- **Officer Dashboard** — Verification officers see paginated applicant lists scoped to their assignments, with filtering, flagging, and CSV export.
- **Supervisor Oversight** — Supervisors manage officers, review flagged cases (approve/reject), edit course requirements, and view system-wide analytics.
- **Role-Based Access Control** — Three-tier RBAC (candidate, officer, supervisor) enforced at the API level with JWT authentication and bcrypt password hashing.
- **Rate Limiting** — Upstash Redis-backed rate limiting on verification and auth endpoints to prevent abuse.
- **Audit Logging** — Every verification attempt, login, and administrative action is logged with timestamps and acting officer.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, React Router 7, Tailwind CSS 4, Framer Motion, Recharts |
| Backend | Vercel Serverless Functions (Node.js) |
| Database | PostgreSQL (Neon) via Prisma ORM |
| Auth | JWT + bcrypt, role-based middleware |
| Rate Limiting | Upstash Redis |
| Deployment | Vercel |

## Project Structure

```
├── api/                  # Serverless API routes
│   ├── _lib/             # Shared helpers (db client, auth, rate limiter)
│   ├── auth/             # Login endpoint
│   ├── applicants/       # Applicant listing, detail, flagging, export
│   ├── verify.js         # Token verification + eligibility check
│   ├── status.js         # Applicant status lookup
│   ├── officers.js       # Officer CRUD (supervisor only)
│   ├── course-requirements.js  # Course requirement CRUD
│   ├── stats.js          # Dashboard analytics
│   └── *.test.js         # Unit tests
├── src/
│   ├── pages/            # React page components
│   │   ├── Landing.jsx           # Public landing page
│   │   ├── ApplicantPortal.jsx   # Candidate submission form
│   │   ├── StatusLookup.jsx      # Check verification status
│   │   ├── AdminLogin.jsx        # Officer/supervisor login
│   │   └── AdminDashboard.jsx    # Officer + supervisor dashboard
│   ├── lib/              # Client-side utilities (grade helpers)
│   └── styles/           # CSS files
├── prisma/
│   ├── schema.prisma     # Database schema
│   ├── migrations/       # Migration history
│   └── seed.js           # Demo data seeder
└── vercel.json           # Deployment config + security headers
```

## Database Schema

- **ExamToken** — Stores token records with exam type, year, candidate results (JSON), and redemption state.
- **Applicant** — Tracks each submission: status (pending → verified/failed/flagged → approved/rejected), linked course requirement, and eligibility detail.
- **Officer** — System users with role (officer/supervisor), bcrypt-hashed passwords.
- **CourseRequirement** — Editable O'Level requirements per course: compulsory subjects, optional pool, minimum credits.
- **VerificationLog** — Immutable audit trail of all system actions.

## Running Locally

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Fill in: DATABASE_URL, JWT_SECRET, UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN

# Run database migrations
npx prisma migrate dev

# Seed demo data
npx prisma db seed

# Start development server
npm run dev
```

## Testing

```bash
npm test
```

Unit tests cover the verification endpoint (atomic token guard, duplicate rejection), officer CRUD, course-requirement eligibility logic, and grade normalisation.

## Author

**Oladele Emmanuel Biodun** (Matric No: 231221)
Department of Computer Science, University of Ibadan
Supervisor: Dr. Abiola
