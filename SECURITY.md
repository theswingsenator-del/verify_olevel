# Security Policy

This is an academic final-year project that runs on simulated exam-body data, but it still handles authentication, role-based access, and a publicly accessible demo.

## Reporting a vulnerability

If you find a security issue — authentication bypass, broken access control, injection, information disclosure, or anything that could expose officer or applicant data — please report it privately rather than opening a public issue.

- Open a private security advisory: [Report a vulnerability](https://github.com/theswingsenator-del/verify_olevel/security/advisories/new)

Please include a clear description, reproduction steps, and the affected endpoint or file if you can. I usually reply within a few days.

## In scope

- The deployed demo at https://verify-olevel.vercel.app
- The `main` branch of this repository

## Out of scope

- Denial of service, brute-force login attempts, or load testing against the demo
- Social engineering
- Any attack that requires physical access to a machine

## Credentials

The seeded demo officers all share one password set via the `SEED_PASSWORD` environment variable at seed time. The password is never written to the repository; the README lists only the officer IDs.
