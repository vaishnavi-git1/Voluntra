# Voluntra

## Local setup

1. Install Node.js 18 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env`. Set `DATABASE_URL` to your PostgreSQL/Neon connection string and set a private `AUTH_SECRET`.
4. Run `npx prisma db push` to apply the Prisma schema. This project uses additive schema changes; review Prisma output and do not accept data-loss prompts without approval.
5. Run `npm run db:catalog` to add the canonical skill categories and skills. This command does not create demo accounts or opportunities.
6. To preview and then merge duplicate skill records without losing volunteer, organization, or opportunity skill links, run `npm run db:consolidate-skills` and review the list; run `npm run db:consolidate-skills -- --apply` only when approved.
7. Optionally, run `npm run db:seed` to add demo accounts and opportunities for local development. Do not run demo seeding against production.
8. Run `npm run dev`, then open http://localhost:3000.

Organizations can register at `/register/organization`. New profiles require admin approval before their owners can publish opportunities. Approved organization profiles are available from `/organizations`.
