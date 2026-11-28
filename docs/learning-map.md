# Learning map: the whole project in 3 sentences

Learn this top-down. Master **Level 1** first: say the three sentences from memory, in your own words, and give one example from this project for each. Only then open Level 2 for **one** sentence at a time, and so on. Every new concept you meet should slot under one of these sentences; if it doesn't, ask where it belongs before learning it.

Unity comparisons are in *italics*.

---

## Level 1: the three sentences

1. **A website is a conversation:** the browser asks, servers answer, and a database remembers.
2. **Code goes live through a pipeline:** branch → checks → merge → automatic deploy, with settings and secrets kept on the hosts, not in the code.
3. **Product engineering means deciding with evidence:** measure what people do and what the code does, then write down why you chose what you chose.

---

## Level 2: each sentence becomes three

### 1. The conversation (what we built)

- **1a. Front end:** Next.js on Vercel turns React components into pages; most of the page is plain HTML made ahead of time, and only small "client components" run code in the visitor's browser.
- **1b. Back end:** NestJS on Render is an API: it receives requests (`POST /contact`), checks them against rules, and answers with data plus a status code.
- **1c. Database:** PostgreSQL on Neon keeps data in tables after the request is over; only the API talks to it, and migrations change its shape safely.

### 2. The pipeline (how it gets live)

- **2a. Git:** work happens on a branch, is saved as commits, is reviewed in a pull request, and merged into `main`; `main` is always what's live.
- **2b. Checks:** before merging, lint, type check, tests and build each try to catch mistakes; if one fails, it doesn't ship.
- **2c. Deploy and config:** Vercel and Render rebuild automatically on every merge to `main`; environment variables give each place its own settings and secrets.

### 3. Evidence (why it's built this way)

- **3a. Analytics:** one `track()` function sends a fixed list of events, chosen to answer specific questions like "do visitors who read VoidAuto get in touch?"
- **3b. Proof that it works:** tests prove behaviour, live checks prove the deploy, and performance is measured before and after any change. Numbers are never invented.
- **3c. Decisions:** every real choice is written as problem → options → trade-offs → decision → result, including the honest downsides.

---

## Level 3: each sub-sentence becomes three

### 1a. Front end
1. A **React component** is a function that returns UI. It takes **props** as inputs. *Like a prefab with Inspector fields.* Examples: `TitleBlock`, `Figure`.
2. The **App Router** maps folders to URLs: `app/voidauto/page.tsx` becomes `/voidauto`. `layout.tsx` wraps every page. *Like UI that stays alive across scenes.*
3. A **client component** (`"use client"`) runs in the browser because it needs the browser: playing a video when it's on screen (`LoopVideo`), or sending a form (`ContactForm`). Everything else stays on the server and ships as HTML.

### 1b. Back end
1. An **endpoint** is a method plus a path (`POST /contact`). A **controller** receives the request and a **service** does the work. *The controller is like an input handler; the service holds the game logic.*
2. **Validation:** a Zod schema (the DTO) describes a valid body. A bad body gets a **400** with the reasons. Too many requests get a **429**. A success gets a **200**.
3. **Dependency injection:** a class lists what it needs in its constructor, and Nest builds and hands those things over. That's how tests can pass in a fake database. *Like assigning references in the Inspector instead of calling `Find()`.*

### 1c. Database
1. A **table** is rows and columns (`contact_messages`: id, name, email, message, created_at). The schema lives in code (`schema.ts`).
2. A **migration** is a generated SQL file that changes the table's shape. The API applies new ones when it starts, so every database matches the code.
3. Locally, the API uses **PGlite**, a real Postgres running inside Node. In production it uses Neon, through `DATABASE_URL`. Same code, different connection.

### 2a. Git
1. A **commit** is a saved snapshot with a message. Keep commits small, one logical change each. *Like a well-labelled version in Plastic/Collab.*
2. A **branch** is a separate line of work. A **pull request** is a request to merge it, and it's where changes get reviewed.
3. **Merging** into `main` is what triggers a deploy. Switching branches fails if you have uncommitted changes that would be overwritten: commit them, stash them, or discard them first.

### 2b. Checks
1. **Lint** reads code without running it and flags likely mistakes and style problems: unused imports, wrong React patterns. *Like the yellow warnings in the Unity console, but before you press Play.*
2. **Type check** (TypeScript) catches wrong shapes, like sending an event name that doesn't exist. **Tests** run the code and assert results, like "spam is not stored".
3. **Build** produces the real production version. Passing in `npm run dev` doesn't guarantee the build passes, so always run the build too.

### 2c. Deploy and config
1. **Vercel** hosts the site, **Render** hosts the API, **Neon** hosts the database. Each one redeploys from GitHub by itself.
2. **Environment variables** hold per-place settings (`DATABASE_URL`, `CORS_ORIGINS`, `RESEND_API_KEY`). Secrets live only in the hosts' dashboards, never in Git. `.env.example` lists the names without the values.
3. Anything starting with `NEXT_PUBLIC_` is built into browser code, so it's **public**. Only identifiers that are designed to be public go there (PostHog key, GA ID, API URL).

### 3a. Analytics
1. The **event schema** is one TypeScript type listing every event and its properties (`analytics.ts`, `docs/analytics.md`).
2. A **funnel** is a sequence of steps with drop-off between them: home page view → `case_study_opened` → `contact_submitted`.
3. **Consent:** PostHog runs without cookies for everyone. Google Analytics sets cookies, so it loads only after the visitor clicks "Allow".

### 3b. Proof
1. **Unit tests** check one class with fakes around it. **End-to-end tests** start the whole API and send real HTTP requests.
2. **Live checks** after deploying: does the page answer 200, does `/health` answer, does CORS allow only the site, did the alert email arrive?
3. **Performance** (still to do): measure page weight and load metrics first, change one thing, measure again, and record both numbers.

### 3c. Decisions
1. Use the format problem → options → trade-offs → decision → result, in `docs/decisions.md`.
2. Name the costs honestly: the free API sleeps (about 50 s to wake, softened by a warm-up ping), migrations run on startup (fine for one instance), there's no CAPTCHA (honeypot and timing check instead).
3. Say what was AI-assisted and what you understand yourself. The interview goal is explaining these ideas, not having memorised every line.
