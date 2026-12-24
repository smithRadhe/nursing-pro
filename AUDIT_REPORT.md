# Nursing Pro 2.0 — code audit report

**Audit date:** 24 December 2026  
**Pinned runtime baseline:** Node.js 22.12+, Next.js 16.5.3, React 19.3.1, Auth.js / NextAuth 5.0.0-beta.32, Prisma ORM 7.10.1.

**Scope:** Source-level review of the current project directory, clinical formula/scoring modules, unit conversion, date planning, authentication routes, saved-history API, Prisma schema/migration and deployment configuration.

## Checks completed

- TypeScript/TSX syntax transpilation completed for all 13 project `.ts` / `.tsx` source and configuration files.
- Strict TypeScript checking completed for the standalone calculation, scoring, unit-conversion and date-planning libraries.
- All 36 calculator definitions were run with representative valid sample inputs. Each passed its input validator and returned a finite result.
- Standard unit conversions were round-trip tested across every source/target pair in every standard unit group.
- Laboratory conversions were round-trip tested for every supported analyte. `mEq/L` is rejected for non-electrolytes and is restricted to sodium, potassium, calcium and magnesium with the configured valence.
- APACHE II option identity was checked so its two oxygenation pathways remain distinct even when they yield the same points. The maximum possible total, including acute-renal-failure creatinine doubling, was checked as 71.
- Classic SOFA was checked for six organ-system subscores and a maximum total of 24. The UI explicitly distinguishes classic SOFA from SOFA-2.
- Vaccine schedule date arithmetic was tested for day offsets, week offsets, calendar-month offsets, month-end dates and leap years.
- EDD calculation was tested for 28-day and adjusted cycle lengths, invalid dates and future LMP dates.
- Google OAuth route, current-user route and saved-calculation routes were inspected. Saved records are scoped to the authenticated user; delete operations also include the authenticated user's ID.
- Prisma schema and initial PostgreSQL migration were compared for tables, columns, indexes and foreign-key relationships.
- `.env` and generated/runtime folders are excluded from the project archive; `.env.example` is included.

## Checks not completed in this environment

The package registry connection timed out during dependency installation attempts. No complete `node_modules` installation was available. Therefore these checks were **not** run and must not be assumed to have passed:

- Full-project `npm run typecheck` with all Next.js/Auth.js/Prisma dependency types installed.
- `npm run build` / Next.js production build.
- `prisma validate`, `prisma generate` against the installed Prisma CLI, or a live `prisma migrate deploy`.
- Live PostgreSQL connectivity, Google OAuth sign-in/sign-out, saved-history browser testing, or a Vercel deployment smoke test.

This report records successful source-level and pure-module checks; it is not a claim that a production build or live deployment has passed.

## Required checks before deployment

1. Copy `.env.example` to `.env` and enter real credentials/connection strings. Do not commit `.env`.
2. Run `npm install` with Node.js 22.12 or newer.
3. Run `npm run typecheck` and resolve any dependency/type errors.
4. Run `npm run build` and resolve any build errors.
5. For a new PostgreSQL database, run `npx prisma migrate deploy`. If an earlier app version already created tables, back up and compare the schema before baselining; do not apply the initial migration blindly.
6. On a staging deployment, test Google login, logout, session persistence, saving, listing and deleting records from two separate user accounts.
7. Obtain independent clinical validation of all formulas, thresholds, units and vaccine presets before any clinical use.

## Important clinical scope

- APACHE II is a manual scoring worksheet; it does not calculate a patient-specific mortality probability.
- The score called **SOFA** is the classic six-organ-system SOFA score, not SOFA-2.
- Vaccine schedules are date-planning presets only. They do not determine eligibility, exposure category, immunoglobulin indication, product suitability or treatment.
- EDD is an LMP-based estimate and may be revised by clinical/ultrasound dating.
- The application is an educational aid, not a medical device, prescription tool or validated clinical decision-support system. Never enter patient-identifiable information.
