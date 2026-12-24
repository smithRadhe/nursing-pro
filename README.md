# Nursing Pro 2.0

A nursing-focused clinical calculation and study-support web app built with Next.js 16, TypeScript, Prisma 7, PostgreSQL and Google sign-in. It includes light/dark appearance, formula calculators, patient scoring worksheets (including APACHE II and classic SOFA), vaccine date planning, unit conversions and an EDD estimate.

> **Clinical safety:** This is an educational calculation aid, not a medical device, prescription tool or validated clinical decision-support system. It must not be used as the sole basis for diagnosis, treatment, medication preparation or administration. Independently verify every input, unit, result, scoring definition and current local protocol. Never enter patient-identifiable information.

See [`AUDIT_REPORT.md`](./AUDIT_REPORT.md) for the source-level checks completed and the build/deployment checks that still require your environment.

## 1. Requirements

- Node.js 22.12 or newer (required by the pinned Prisma 7 toolchain)
- PostgreSQL database (for example Neon, Supabase or another hosted PostgreSQL provider)
- Google OAuth Web application credentials
- GitHub account and Vercel account for deployment

## 2. Local setup

```bash
cp .env.example .env
```

Fill in `.env` (especially `DATABASE_URL`) **before** installing dependencies, because the install hook generates the Prisma client. Then install, apply the included initial migration and start the app:

```bash
npm install
npx prisma migrate deploy
npm run typecheck
npm run dev
```

Open `http://localhost:3000`.

For development where you want Prisma to create/edit migrations, use `npx prisma migrate dev --name <migration-name>` rather than `migrate deploy`.

## 3. Google OAuth setup

In Google Cloud Console:

1. Configure the OAuth consent screen.
2. Create an OAuth client ID with application type **Web application**.
3. Add these authorized JavaScript origins:
   - Local: `http://localhost:3000`
   - Production: `https://YOUR-VERCEL-DOMAIN`
4. Add these authorized redirect URIs:
   - Local: `http://localhost:3000/api/auth/callback/google`
   - Production: `https://YOUR-VERCEL-DOMAIN/api/auth/callback/google`
5. Copy the client ID and client secret into `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`.

Never commit `.env`, `.env.local` or expose the Google client secret.

## 4. Environment variables

- `AUTH_SECRET`: generate a strong secret with `openssl rand -base64 32`.
- `AUTH_URL`: local URL for development; your full HTTPS Vercel domain in production.
- `AUTH_TRUST_HOST`: set to `true` for the deployed host environment.
- `AUTH_GOOGLE_ID`: Google OAuth client ID.
- `AUTH_GOOGLE_SECRET`: Google OAuth client secret.
- `DATABASE_URL`: runtime PostgreSQL connection string. For Vercel/serverless use your provider’s pooled connection URL, including required SSL parameters.
- `DIRECT_URL`: optional direct PostgreSQL connection string for Prisma migrations. If your provider supplies a direct and pooled URL, set both; otherwise it can be omitted and migrations use `DATABASE_URL`.

Set all of these in Vercel → Project → Settings → Environment Variables for the appropriate environments. Do not paste secrets into source code or chat.

## 5. Database and saved history

The initial PostgreSQL migration is included under `prisma/migrations`. For a brand-new database, apply it before relying on login or saved calculations. If an earlier Nursing Pro version already created these tables (for example with `prisma db push`), do **not** run this initial migration blindly: back up the database, compare the live schema with `prisma/schema.prisma`, and baseline the migration history only after confirming they match. Otherwise `migrate deploy` may fail because the tables already exist.

```bash
npx prisma migrate deploy
```

The application uses Prisma 7 with the PostgreSQL driver adapter, the Auth.js Prisma adapter and database-backed NextAuth sessions. Saved calculations are scoped to the signed-in user's database ID; deletion is also constrained by the signed-in user's ID. The history screen displays up to the latest 100 records.

## 6. Deploy to Vercel

1. Push the project folder to a new GitHub repository.
2. Import that repository in Vercel.
3. Set the Vercel Node.js version to 22.x (22.12 or newer) and add all environment variables from section 4.
4. Confirm the PostgreSQL database is reachable from Vercel. Use the provider’s pooled URL for `DATABASE_URL` and direct URL for `DIRECT_URL` when both are available.
5. Apply migrations to the production database (`npx prisma migrate deploy`) using `DIRECT_URL` when configured (otherwise `DATABASE_URL`) before using database-backed features.
6. Add the production Google OAuth callback URL in Google Cloud Console.
7. Deploy or redeploy the project.

The Vercel build runs `prisma generate` followed by `next build`. Prisma 7 uses `prisma7.config.ts` for the migration connection URL and the PostgreSQL driver adapter (`@prisma/adapter-pg`) at runtime. The runtime pool is capped at five connections per app instance with a five-second connection timeout; use a pooled database URL for serverless deployments. Database migrations are a separate deployment step and are not silently run during the build.

## 7. Included calculators

- Drug dose, weight-based dose, IV drops/min, IV pump rate, dilution and drug concentration
- Parkland burn-fluid estimate
- Ejection fraction, stroke volume, cardiac output, MAP, pulse pressure and shock index
- BMI, BSA, pediatric estimates and maintenance-fluid estimate
- Urine output, anion gap, corrected sodium, corrected calcium, osmolality, free-water deficit and creatinine clearance estimate
- Minute/alveolar ventilation, Winter's formula, P/F ratio, oxygen-cylinder duration and QTc (Bazett)
- Patient scoring: GCS, APGAR, BISAP, Morse Fall Scale, Braden, qSOFA, FLACC, PHQ-9, APACHE II and SOFA
- Vaccine date scheduler and estimated due date (EDD) calculator
- Unit conversion for length, weight, pressure, volume, IU based on stated product concentration, and selected laboratory analytes

## 8. APACHE II and SOFA notes

**APACHE II:** The worksheet includes acute physiology points, age points, chronic health points, the oxygenation pathway selected according to FiO₂, and doubling of creatinine points when acute renal failure criteria apply. The intended acute physiology window is the worst qualifying values in the first 24 hours after ICU admission. The score is not an individual mortality prediction by itself.

**SOFA (classic):** This is the classic SOFA score, not the newer SOFA-2 score. The worksheet totals six organ-system subscores (respiratory, coagulation, liver, cardiovascular, CNS and renal), each from 0 to 4, for a total from 0 to 24. Respiratory-support and vasopressor criteria matter. Use consistent assessment timing and the SOFA version adopted by the treating institution.

Both are simplified manual worksheets. They require clinician review of source values and applicable definitions; they are not substitutes for the original scoring reference, ICU protocol or clinical judgment.

## 9. Vaccine scheduler notes

The scheduler performs calendar arithmetic only. Its primary India rabies PEP presets mirror the NCDC IM day 0/3/7/14/28 and ID day 0/3/7/28 regimens, but it does not determine exposure category, prior vaccination, immune status, rabies immunoglobulin indication, route suitability or product-specific instructions. Animal bites require immediate professional assessment and thorough wound washing; Category III exposures may require rabies immunoglobulin. Previously vaccinated or immunocompromised people may need a different regimen. Do not use this date tool to decide whether prophylaxis is required.

The infant Hepatitis B sequence is a planning aid for a birth dose (give within 24 hours) followed by 6-, 10- and 14-week Hepatitis B-containing doses (the later Hepatitis B-containing doses are commonly delivered through pentavalent vaccine in India's UIP). Adult Hepatitis B 0-, 1- and 6-calendar-month and two-dose Hepatitis A presets are examples only; product, age, risk, previous doses and current national guidance can change the schedule.

## 10. Unit conversion notes

- IU and mL are convertible only when the exact product concentration in IU/mL is known.
- Laboratory mass-to-molar conversions use analyte-specific molecular mass.
- mEq/L is enabled only for the electrolytes supported here (sodium, potassium, calcium and magnesium) and uses the stated ionic valence.
- The converter rejects negative values and invalid unit/analyte combinations. Always verify the units on the original laboratory report and product label.

## 11. Runtime and dependency baseline

The project pins Next.js 16.5.3, React 19.3.1, Auth.js / NextAuth 5.0.0-beta.32 and Prisma ORM 7.10.1. The Prisma `prisma-client-js` generator is retained for compatibility with the official Auth.js Prisma adapter type contract; it is deprecated upstream but still supported. Review adapter compatibility before future Prisma upgrades. Prisma 7 requires a PostgreSQL driver adapter and ESM configuration; these are wired through `src/lib/prisma.ts`, `prisma7.config.ts` and the `type: module` package setting. Do not casually change only one Prisma package version: keep `prisma`, `@prisma/client` and `@prisma/adapter-pg` on the same 7.10.1 version.

## 12. Production readiness

Before any real clinical use, obtain independent clinical validation of every formula and threshold, privacy/security review, penetration testing, access-control review, audit logging, backup/restore testing, retention policy approval and dependency review. Saved history is not a medical record and should not contain patient-identifiable information.

## Reference sources for selected worksheets

- APACHE II: [Oxford Academic scoring table](https://academic.oup.com/view-large/132974631) and [NIHR APACHE II appendix](https://njl-admin.nihr.ac.uk/document/download/2022240#page=43).
- SOFA: [Merck Manual SOFA scoring table](https://www.merckmanuals.com/professional/multimedia/table/sequential-organ-failure-assessment-sofa-score).
- India rabies prophylaxis: [National Guidelines for Rabies Prophylaxis, NCDC](https://ncdc.mohfw.gov.in/wp-content/uploads/2025/06/Rabies-Guidelines.pdf).
- India infant Hepatitis B / UIP schedule (current MoHFW schedule): [National Health Mission immunization schedule](https://mohfw.gov.in/sites/default/files/Unit2NationalImmunizationSchedule.pdf#page=5).
