# Daniel B. Benito — Portfolio

**Live:** [danielbbenito.vercel.app](https://danielbbenito.vercel.app) · [How it's built](https://danielbbenito.vercel.app/how-this-site-was-built)

Portfolio of a Unity/C# systems developer: three game prototypes (VoidAuto, VoidFarm, Fatanis), plus this site, a small full-stack project with a contact API, a database and analytics.

## Stack

| Part | Built with | Hosted on |
|---|---|---|
| Website (`apps/web`) | Next.js 16, React 19, TypeScript, Tailwind CSS 4 | Vercel |
| Contact API (`apps/api`) | NestJS 12, Zod validation, rate limiting, Drizzle ORM | Render |
| Database | PostgreSQL (PGlite for local dev and tests) | Neon |
| Email alerts | Resend | |
| Analytics | PostHog and Google Analytics 4 behind one `track()` function | |

## Structure

```
apps/
  web/   Next.js site
  api/   NestJS API: POST /contact, GET /health
docs/
  decisions.md     decision log: problem, options, trade-offs, decision, result
  analytics.md     event schema
  performance.md   Lighthouse measurements, before and after
  media.md         how the game captures were prepared for the web
  resume/          résumé source (HTML, printed to apps/web/public/daniel-benito-resume.pdf)
```

A monorepo with **npm workspaces**: one `npm install` at the root installs both apps.

## Run it locally

Requires Node.js 22 or newer.

```bash
npm install
npm run dev:api   # API on http://localhost:3001 (uses PGlite; no database to install)
npm run dev:web   # site on http://localhost:3000
```

Optional settings are listed in `apps/api/.env.example` and `apps/web/.env.example`. Without them, the API uses a local database and skips email, and the site sends no analytics.

## Checks

```bash
npm run lint:web
npm run build:web
npm run lint:api
npm run test:api                         # unit tests
npm run test:e2e --workspace=api         # end-to-end tests against an in-memory database
```

Game project code is private; walkthroughs on request.
