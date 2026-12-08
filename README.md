# Automated O'Level Results Verification System

> A web-based system that automates O'Level (WAEC/NECO) result verification for university admissions — built as a final-year project for the Department of Computer Science, University of Ibadan.

[![CI](https://github.com/theswingsenator-del/verify_olevel/actions/workflows/ci.yml/badge.svg)](https://github.com/theswingsenator-del/verify_olevel/actions/workflows/ci.yml)

**Live Demo:** [verify-olevel.vercel.app](https://verify-olevel.vercel.app)

---

## The Problem

At the University of Ibadan, O'Level result verification during post-UTME screening is entirely manual. Admission officers individually check each candidate's WAEC or NECO scratch-card token against the examination body's portal — one at a time. With over 5,000 applicants per session, this process takes **3–6 working days per applicant**, is prone to human error, and provides no centralised record of what was checked or by whom.

This system replaces that workflow with an automated, role-based platform that verifies tokens against exam-body databases in real time, checks course-specific O'Level eligibility, and maintains a full audit trail.

---

## Screenshots

### Landing Page
The public-facing page explains the system, its capabilities, and the 4-step verification process.

![Landing Page](screenshots/landing.png)

### Officer Sign-In
Role-based authentication for admission officers and supervisors. All login activity is logged.

![Officer Login](screenshots/admin-login.png)

### Candidate Submission Portal
Candidates enter their JAMB registration number, exam body (WAEC/NECO), year, and scratch-card token.

![Candidate Portal](screenshots/portal.png)

### Status Lookup
Candidates can check their verification status at any time using their application number.

![Status Lookup](screenshots/status.png)

---

## Key Features

### For Candidates
- **Self-service submission** — Enter exam token, type (WAEC/NECO), exam year, and application number through a clean portal interface
- **Instant verification** — Results returned with full subject-by-subject breakdown in under 15 seconds
- **Course eligibility check** — System automatically evaluates whether the candidate's O'Level results meet the specific requirements for their chosen course (compulsory subjects, optional pool, minimum credit count)
- **Status tracking** — Check verification status anytime via application number lookup

### For Officers
- **Paginated dashboard** — View all applicants assigned to them with status filters (pending, verified, failed, flagged)
- **One-click result inspection** — Expand any applicant to see their full subjects, grades, and eligibility breakdown
- **Flagging system** — Flag suspicious submissions with a reason for supervisor review
- **CSV export** — Export filtered applicant lists for record-keeping

### For Supervisors
- **System-wide visibility** — See all applicants across all officers, not just their own assignments
- **Flagged case review** — Approve or reject flagged submissions with recorded decisions
- **Officer management** — Create, deactivate, and manage officer accounts
- **Course requirement editing** — Add or modify O'Level requirements per course (compulsory subjects, optional subjects, minimum credits) without redeploying the system
- **Analytics dashboard** — Live charts showing verification volume, status distribution, and processing metrics

### Security & Integrity
- **Atomic token redemption** — A conditional-write guard (`WHERE isUsed = false`) ensures each token can only be redeemed once, even if two requests arrive simultaneously. Exactly one succeeds; the other is rejected.
- **Role-Based Access Control (RBAC)** — Three-tier access (candidate → officer → supervisor) enforced at the API level through JWT middleware. Officers can only see their own assigned applicants; supervisors see everything.
- **Rate limiting** — Upstash Redis-backed rate limiting on verification and authentication endpoints to prevent brute-force and abuse
- **Audit logging** — Every verification attempt, login, flag, approval, and rejection is timestamped, recorded against the applicant, and attributed to the acting officer
- **Input validation** — All API inputs validated with Zod schemas before processing
- **Security headers** — CSP, X-Frame-Options, referrer policy, and permissions policy configured via `vercel.json`

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 19, React Router 7 | SPA with client-side routing |
| **Styling** | Tailwind CSS 4, Framer Motion | Utility-first CSS + page transition animations |
| **Charts** | Recharts | Dashboard analytics visualisations |
| **Backend** | Vercel Serverless Functions (Node.js) | Stateless API endpoints |
| **Database** | PostgreSQL via Neon | Serverless Postgres with connection pooling |
| **ORM** | Prisma 7 | Type-safe database queries + migrations |
| **Auth** | JWT + bcrypt | Stateless token-based authentication |
| **Rate Limiting** | Upstash Redis | Distributed rate limiting across serverless instances |
| **Validation** | Zod | Runtime input schema validation |
| **Testing** | Vitest | Unit tests for API endpoints and business logic |
| **Deployment** | Vercel | Automatic deployments from GitHub |

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                        CLIENT (React SPA)                    │
│                                                              │
│  Landing ──► Candidate Portal ──► Status Lookup              │
│                                                              │
│  Officer Login ──► Admin Dashboard (Officer / Supervisor)    │
└──────────────────────┬───────────────────────────────────────┘
                       │ HTTPS
                       ▼
┌──────────────────────────────────────────────────────────────┐
│               VERCEL SERVERLESS FUNCTIONS                    │
│                                                              │
│  POST /api/verify          ← Token verification + eligibility│
│  GET  /api/status          ← Applicant status lookup         │
│  POST /api/auth/login      ← Officer/supervisor login (JWT)  │
│  GET  /api/applicants      ← Paginated applicant list        │
│  GET  /api/applicants/:id  ← Single applicant detail         │
│  PATCH /api/applicants/:id ← Flag / approve / reject         │
│  GET  /api/stats           ← Dashboard analytics             │
│  CRUD /api/officers        ← Officer management (supervisor) │
│  CRUD /api/course-requirements ← Course rules (supervisor)   │
│  GET  /api/export          ← CSV export                      │
│                                                              │
│  Middleware: JWT auth, RBAC, rate limiting, audit logging     │
└──────────────────────┬───────────────────────────────────────┘
                       │
          ┌────────────┼────────────┐
          ▼            ▼            ▼
   ┌───────────┐ ┌──────────┐ ┌──────────────┐
   │ PostgreSQL│ │  Upstash │ │ Exam Provider │
   │  (Neon)   │ │  Redis   │ │  (Simulated) │
   │           │ │          │ │              │
   │ Applicants│ │  Rate    │ │ WAEC / NECO  │
   │ Tokens    │ │  Limits  │ │ token lookup │
   │ Officers  │ │          │ │              │
   │ Courses   │ │          │ │              │
   │ Logs      │ │          │ │              │
   └───────────┘ └──────────┘ └──────────────┘
```

---

## Project Structure

```
verify_olevel/
├── api/                          # Serverless API routes
│   ├── _lib/                     # Shared backend utilities
│   │   ├── db.js                 #   Prisma client singleton
│   │   ├── auth.js               #   JWT verification, role middleware, IP extraction
│   │   ├── rateLimit.js          #   Upstash Redis rate limiter
│   │   ├── examProvider.js       #   Exam body integration (simulated/live)
│   │   ├── requirements.js       #   Course eligibility checking logic
│   │   └── assign.js             #   Officer assignment (round-robin)
│   ├── auth/
│   │   └── login.js              #   POST — officer/supervisor login
│   ├── applicants/
│   │   ├── index.js              #   GET — paginated applicant list with filters
│   │   └── [id]/
│   │       └── index.js          #   GET/PATCH — applicant detail, flagging, decisions
│   ├── verify.js                 #   POST — token verification + eligibility
│   ├── verify.test.js            #   Tests: atomic guard, duplicate rejection
│   ├── status.js                 #   GET — applicant status lookup
│   ├── officers.js               #   GET/POST/PATCH — officer CRUD (supervisor)
│   ├── officers.test.js          #   Tests: RBAC enforcement
│   ├── course-requirements.js    #   GET/POST/PUT — course requirement CRUD
│   ├── course-requirements.test.js
│   ├── stats.js                  #   GET — dashboard analytics
│   ├── export.js                 #   GET — CSV export
│   └── activity.js               #   GET — recent activity feed
├── src/
│   ├── App.jsx                   # Router configuration
│   ├── main.jsx                  # React entry point
│   ├── pages/
│   │   ├── Landing.jsx           #   Public landing page
│   │   ├── Landing.css
│   │   ├── ApplicantPortal.jsx   #   Candidate submission form
│   │   ├── ApplicantPortal.css
│   │   ├── StatusLookup.jsx      #   Verification status checker
│   │   ├── StatusLookup.css
│   │   ├── AdminLogin.jsx        #   Officer/supervisor login
│   │   ├── AdminLogin.css
│   │   ├── AdminDashboard.jsx    #   Full dashboard (officer + supervisor views)
│   │   └── AdminDashboard.css
│   ├── lib/
│   │   ├── grades.js             #   Grade normalisation + credit checking
│   │   └── grades.test.js
│   └── styles/                   #   Global CSS
├── prisma/
│   ├── schema.prisma             # Database schema (5 models)
│   ├── migrations/               # Migration history
│   └── seed.js                   # Demo data: 5 officers, 20 tokens, 10 courses
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── vercel.json                   # Deployment config + security headers
├── vite.config.js                # Vite build configuration
├── vitest.config.js              # Test configuration
├── eslint.config.js              # Linting rules
└── package.json
```

---

## Database Schema

The system uses 5 models in PostgreSQL, managed through Prisma:

| Model | Purpose | Key Fields |
|-------|---------|-----------|
| **ExamToken** | Stores exam body token records | `token` (PK), `type` (WAEC/NECO), `year`, `results` (JSON), `isUsed`, `usedAt` |
| **Applicant** | Tracks each verification submission | `appNumber`, `status` (pending → verified/failed/flagged → approved/rejected), `courseRequirementId`, `meetsRequirement`, `requirementDetail` (JSON) |
| **Officer** | System users (officers + supervisors) | `id`, `name`, `role`, `passwordHash` (bcrypt), `active` |
| **CourseRequirement** | O'Level requirements per course | `courseName`, `compulsorySubjects[]`, `optionalSubjects[]`, `optionalCount`, `minCredits` |
| **VerificationLog** | Immutable audit trail | `applicantId`, `token`, `action`, `result`, `actingOfficerId`, `ip`, `createdAt` |

### Verification Flow (State Machine)

```
              ┌─────────────┐
              │   pending    │
              └──────┬───────┘
                     │ POST /api/verify
            ┌────────┴────────┐
            ▼                 ▼
     ┌─────────────┐  ┌─────────────┐
     │   verified   │  │   failed    │
     └──────┬───────┘  └─────────────┘
            │ Officer flags
            ▼
     ┌─────────────┐
     │   flagged    │
     └──────┬───────┘
            │ Supervisor decision
     ┌──────┴──────┐
     ▼             ▼
┌──────────┐ ┌──────────┐
│ approved │ │ rejected │
└──────────┘ └──────────┘
```

---

## Core Algorithm: Atomic Token Redemption

The most critical piece of logic is ensuring no token is redeemed twice, even under concurrent requests:

```javascript
// Atomic conditional update — exactly one concurrent request succeeds
const redeemed = await prisma.examToken.updateMany({
  where: {
    token: data.token,
    isUsed: false,          // only match if not yet redeemed
  },
  data: {
    isUsed: true,
    redeemedAt: new Date(),
    redeemedBy: data.appNumber,
  },
});

if (redeemed.count === 0) {
  // Another request redeemed first, or token was already used
  return recordApplicant('failed', 'TOKEN_ALREADY_USED', null);
}
```

The `WHERE isUsed = false` clause makes this an **atomic conditional write** at the database level. If two requests race, the database guarantees only one `UPDATE` matches — the other gets `count = 0` and is rejected.

---

## Running Locally

### Prerequisites
- Node.js 18+
- PostgreSQL database (or a [Neon](https://neon.tech) free-tier instance)
- Upstash Redis instance (for rate limiting — [free tier](https://upstash.com) works)

### Setup

```bash
# Clone the repository
git clone https://github.com/theswingsenator-del/verify_olevel.git
cd verify_olevel

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
```

Fill in `.env.local`:
```env
DATABASE_URL=postgresql://...          # Neon pooled connection string
DATABASE_URL_UNPOOLED=postgresql://...  # Neon direct connection (for migrations)
JWT_SECRET=your-secret-key
UPSTASH_REDIS_REST_URL=https://...
UPSTASH_REDIS_REST_TOKEN=...
```

```bash
# Run database migrations
npx prisma migrate dev

# Seed demo data (5 officers, 20 tokens, 10 course requirements)
npx prisma db seed

# Start development server
npm run dev
```

The app runs at `http://localhost:5173`.

### Demo Accounts (after seeding)
Set `SEED_PASSWORD` (12+ characters) in `.env.local` before running the seed. Every seeded officer gets that password, so no credential is ever stored in the repository.

| Role | Officer ID |
|------|-----------|
| Supervisor | OFF005 |
| Officer | OFF001 |

---

## Testing

```bash
# Run all tests
npm test

# Run in watch mode
npm run test:watch
```

Tests cover:
- **Verification endpoint** — Valid token redemption, duplicate rejection (atomic guard), invalid token handling, rate limiting
- **Officer CRUD** — Create, list, deactivate; RBAC enforcement (officer vs. supervisor permissions)
- **Course requirements** — Eligibility checking: compulsory subject matching, optional pool counting, minimum credit threshold
- **Grade normalisation** — Mapping exam-body grade formats to standardised credit/pass/fail classification

---

## Deployment

The project deploys automatically to Vercel on every push to `main`:

1. Vercel detects the Vite framework and builds the React frontend
2. Files in `/api` are deployed as serverless functions
3. `vercel.json` configures SPA routing, function bundling (includes Prisma client), and security headers
4. Database migrations are applied separately via `npx prisma migrate deploy`

---

## Security Measures

| Measure | Implementation |
|---------|---------------|
| Authentication | JWT tokens with configurable expiry, bcrypt password hashing |
| Authorization | Role-based middleware checks on every protected endpoint |
| Rate limiting | Per-IP limits on `/api/verify` and `/api/auth/login` via Upstash Redis |
| Input validation | Zod schemas on all API inputs; malformed requests rejected before DB queries |
| Token integrity | Atomic conditional write prevents double-redemption under concurrency |
| Audit trail | `VerificationLog` table records every action with actor, IP, and timestamp |
| Security headers | Content-Security-Policy, X-Frame-Options (DENY), strict Referrer-Policy, locked-down Permissions-Policy |
| Data scoping | Officers see only their assigned applicants; supervisors see all |

---

## Author

**Oladele Emmanuel Biodun** (Matric No: 231221)
Department of Computer Science, University of Ibadan
Supervisor: Dr. Abiola

---

## License

This project was built as an academic final-year project. All rights reserved.
