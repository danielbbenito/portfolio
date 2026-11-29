import type { Metadata } from "next";
import Link from "next/link";
import { Figure } from "@/components/Figure";
import { Label } from "@/components/Label";
import { TitleBlock } from "@/components/TitleBlock";
import { getLiveStats } from "@/lib/live-stats";

export const metadata: Metadata = {
  title: "How this site was built — Daniel B. Benito",
  description:
    "Build notes for this portfolio: a Next.js front end, a NestJS contact API on PostgreSQL, one analytics wrapper for PostHog and GA4, and the measurements behind it.",
  openGraph: {
    title: "How this site was built — Daniel B. Benito",
    description:
      "Build notes for this portfolio: a Next.js front end, a NestJS contact API on PostgreSQL, one analytics wrapper for PostHog and GA4, and the measurements behind it.",
    url: "/how-this-site-was-built",
  },
};

const REPO = "https://github.com/danielbbenito/portfolio";

// One section: label and title on the left, content on the right (stacked on phones).
function Section({
  label,
  title,
  children,
}: {
  label: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid grid-cols-12 gap-6 border-t border-rule py-16 sm:py-24">
      <div className="col-span-12 lg:col-span-4">
        <Label>{label}</Label>
        <h2 className="mt-3 text-4xl font-black uppercase leading-none tracking-tight font-stretch-extra-condensed sm:text-5xl">
          {title}
        </h2>
      </div>
      <div className="col-span-12 min-w-0 lg:col-span-8">{children}</div>
    </section>
  );
}

// A plain table that scrolls sideways on narrow screens instead of breaking the layout.
function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="overflow-x-auto border border-rule">
      <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-rule">
            {head.map((h) => (
              <th key={h} scope="col" className="px-4 py-3 font-mono text-xs font-normal uppercase tracking-wider text-mute">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-rule last:border-b-0">
              {row.map((cell, j) => (
                <td key={j} className="px-4 py-3 align-top leading-relaxed">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const code = "font-mono text-[0.85em] text-foreground";

// Boxes for the architecture figure.
function Box({ name, detail, accent = false }: { name: string; detail: string; accent?: boolean }) {
  return (
    <div className={`border px-4 py-3 ${accent ? "border-foreground" : "border-rule"}`}>
      <p className="font-semibold">{name}</p>
      <p className="mt-1 font-mono text-xs text-mute">{detail}</p>
    </div>
  );
}

// Live numbers from PostHog, fetched on the server and cached (see lib/live-stats.ts).
async function LiveNumbers() {
  const stats = await getLiveStats();
  const dashboardUrl = process.env.POSTHOG_PUBLIC_DASHBOARD_URL;

  if (!stats) {
    return (
      <p className="max-w-2xl leading-relaxed text-mute">
        The live numbers are unavailable right now.
      </p>
    );
  }

  const pct = (part: number, whole: number) =>
    whole > 0 ? `${Math.round((part / whole) * 100)}%` : "—";
  const updated = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(stats.updatedAt));

  const items: [string, number, string?][] = [
    ["Visits · 7 days", stats.visits7d],
    ["Visits · 30 days", stats.visits30d],
    ["Opened the case study", stats.caseStudyVisitors30d, `${pct(stats.caseStudyVisitors30d, stats.visits30d)} of visits`],
    ["Sent a message", stats.contactVisitors30d, `${pct(stats.contactVisitors30d, stats.visits30d)} of visits`],
    ["Résumé downloads", stats.resumeDownloads30d],
  ];

  return (
    <>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
        {items.map(([label, value, note]) => (
          <div key={label} className="border-t border-rule pt-4">
            <dt className="font-mono text-xs uppercase tracking-wider text-mute">{label}</dt>
            <dd className="mt-2 text-4xl font-black tabular-nums">{value.toLocaleString("en-US")}</dd>
            {note && <dd className="mt-1 font-mono text-xs text-mute">{note}</dd>}
          </div>
        ))}
      </dl>
      <p className="mt-8 max-w-2xl text-sm leading-relaxed text-mute">
        Updated {updated} UTC. The last three are for the past 30 days. PostHog runs without cookies,
        so a visit is one browsing session, not one person, and my own visits are included.
      </p>
      {dashboardUrl && (
        <p className="mt-6 font-mono text-sm uppercase tracking-widest">
          <a
            href={dashboardUrl}
            className="underline decoration-mute underline-offset-8 hover:decoration-foreground"
          >
            Open the PostHog dashboard ↗
          </a>
        </p>
      )}
    </>
  );
}

function Arrow({ label }: { label: string }) {
  return (
    <p className="py-2 pl-4 font-mono text-xs text-mute">
      <span aria-hidden="true">↓ </span>
      {label}
    </p>
  );
}

export default function BuildNotesPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6">
      {/* Header */}
      <section className="py-16 sm:py-20">
        <Link
          href="/"
          className="font-mono text-xs uppercase tracking-widest text-mute hover:text-foreground"
        >
          ← Home
        </Link>
        <Label className="mt-10">This site · Build notes</Label>
        <div className="mt-5">
          <TitleBlock accent="bone" as="h1">How it&rsquo;s built</TitleBlock>
        </div>
        <p className="mt-8 max-w-3xl text-xl leading-relaxed">
          My first full-stack project. A Next.js front end, a NestJS API that receives the contact form
          and stores it in PostgreSQL, and one analytics wrapper feeding PostHog and Google Analytics.
          Below: how the pieces connect, the decisions behind them, and the numbers I measured.
        </p>
        <p className="mt-6 font-mono text-sm uppercase tracking-widest">
          <a
            href={REPO}
            className="text-mute underline decoration-rule underline-offset-8 hover:text-foreground"
          >
            Source on GitHub ↗
          </a>
        </p>
      </section>

      {/* Architecture */}
      <Section label="01 · Architecture" title="Three hosts, one repo">
        <p className="max-w-2xl text-lg leading-relaxed">
          One repository holds both apps. Each merge to <span className={code}>main</span> redeploys
          the website and the API automatically. Settings and secrets live in each host&rsquo;s
          dashboard, never in the code.
        </p>
        <Figure number={1} caption="Two paths: loading a page, and sending the contact form" className="mt-10">
          <div className="grid gap-6 p-5 sm:grid-cols-2 sm:p-8">
            <div>
              <Box name="Visitor's browser" detail="loads the site, sends the form" accent />
              <Arrow label="HTTPS · page request" />
              <Box name="Vercel" detail="Next.js 16 · React 19 · static pages" />
            </div>
            <div>
              <Box name="Visitor's browser" detail="POST /contact · JSON" accent />
              <Arrow label="CORS: only this site may call it" />
              <Box name="Render" detail="NestJS 12 API · validation, spam checks, rate limit" />
              <Arrow label="SQL over TLS" />
              <Box name="Neon" detail="PostgreSQL · contact_messages table" />
              <Arrow label="after saving · best effort" />
              <Box name="Resend" detail="email alert to me" />
            </div>
          </div>
        </Figure>
        <div className="mt-10">
          <Table
            head={["Part", "Built with", "Hosted on"]}
            rows={[
              ["Website", "Next.js 16, React 19, TypeScript, Tailwind CSS 4", "Vercel (free)"],
              ["Contact API", "NestJS 12, Zod validation, @nestjs/throttler", "Render (free)"],
              ["Database", "PostgreSQL through Drizzle ORM; PGlite (in-process Postgres) for local dev and tests", "Neon (free)"],
              ["Email alert", "Resend HTTP API", "Resend (free)"],
              ["Analytics", "PostHog and Google Analytics 4 behind one track() function", "PostHog, Google"],
            ]}
          />
        </div>
      </Section>

      {/* The contact endpoint */}
      <Section label="02 · The API" title="POST /contact">
        <p className="max-w-2xl text-lg leading-relaxed">
          The API has one endpoint, <span className={code}>POST /contact</span>. Each request goes
          through these steps in order. The first one that fails sets the response.
        </p>
        <ol className="mt-8 grid gap-4">
          {[
            ["CORS", "Browsers allow calls to the API only from this site's domain."],
            ["Rate limit", "5 messages per IP address per 10 minutes, and 60 requests per minute overall. Over the limit: 429."],
            ["Validation", "A Zod schema checks the name, email and message length. Invalid input: 400, with the reasons shown under the form."],
            ["Spam checks", "A hidden field that people don't see, and a minimum of 3 seconds between the form appearing and being sent. Spam gets the same 200 response as a real message but isn't stored."],
            ["Save", "The message is stored as a row in PostgreSQL. Database migrations run when the API starts."],
            ["Alert", "An email alert is sent, with reply-to set to the visitor's address. If sending fails, the message is still saved and the visitor still sees the confirmation."],
          ].map(([step, text], i) => (
            <li key={step} className="grid gap-1 border-l-2 border-rule pl-5 sm:grid-cols-[9rem_1fr] sm:gap-6">
              <span className="font-mono text-xs uppercase tracking-widest text-mute">
                {String(i + 1).padStart(2, "0")} · {step}
              </span>
              <span className="leading-relaxed">{text}</span>
            </li>
          ))}
        </ol>
        <p className="mt-8 max-w-2xl leading-relaxed text-mute">
          12 automated tests: unit tests for the spam rules and the email alert, and end-to-end tests that
          start the API with an in-memory database and check storing, the 400, both spam checks and the
          429.
        </p>
      </Section>

      {/* Decisions */}
      <Section label="03 · Decisions" title="Decision log">
        <p className="max-w-2xl text-lg leading-relaxed">
          Each decision is recorded as problem, options, trade-offs, decision and result. Four of them:
        </p>
        <dl className="mt-8 grid gap-8 sm:grid-cols-2">
          {[
            ["One repo, npm workspaces", "Both apps install with one command and share one lockfile. No build tool such as Turborepo: with two apps, its caching would save little."],
            ["PGlite locally, PostgreSQL in production", "No database to install for local development, and each test run starts with an empty database. Both use the same migrations."],
            ["Hidden field and timing, no CAPTCHA", "Visitors don't solve a puzzle, and no third-party script is added. A CAPTCHA is the fallback if spam gets through."],
            ["Free hosting", "The free API sleeps after 15 idle minutes and takes up to a minute to wake. The form pings it when the page loads, so it starts waking while the message is being typed."],
          ].map(([title, body]) => (
            <div key={title} className="border-t border-rule pt-4">
              <dt className="font-semibold">{title}</dt>
              <dd className="mt-2 leading-relaxed text-mute">{body}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {/* Analytics */}
      <Section label="04 · Analytics" title="Events">
        <p className="max-w-2xl text-lg leading-relaxed">
          Every event goes through one <span className={code}>track(event, props)</span> function. The
          event names and their properties are defined as a TypeScript type, so an event that isn&rsquo;t
          on the list fails to compile.
        </p>
        <div className="mt-8">
          <Table
            head={["Event", "Sent when", "Goes to"]}
            rows={[
              [<span key="e" className={code}>case_study_opened</span>, "The VoidAuto case study link is clicked", "PostHog, GA4 (key event)"],
              [<span key="e" className={code}>contact_submitted</span>, "The API accepts the contact form", "PostHog, GA4 (key event)"],
              [<span key="e" className={code}>contact_failed</span>, "The form gets an error; the reason is attached", "PostHog"],
              [<span key="e" className={code}>outbound_clicked</span>, "The email or GitHub link is clicked", "PostHog"],
              [<span key="e" className={code}>resume_downloaded</span>, "The résumé PDF link is clicked", "PostHog, GA4 (key event)"],
            ]}
          />
        </div>
        <p className="mt-8 max-w-2xl leading-relaxed">
          The funnel tracked: home page view, then case study opened, then message sent.
        </p>
        <p className="mt-4 max-w-2xl leading-relaxed text-mute">
          PostHog runs without cookies and stores nothing on the visitor&rsquo;s device, so each visit is
          counted separately. Google Analytics sets cookies, so it loads only after the visitor clicks
          &ldquo;Allow&rdquo;.
        </p>
      </Section>

      {/* Live numbers */}
      <Section label="05 · Live data" title="This site's numbers">
        <p className="mb-8 max-w-2xl text-lg leading-relaxed">
          Read from PostHog&rsquo;s query API on the server, refreshed every 10 minutes. Only visits to
          the live site count.
        </p>
        <LiveNumbers />
      </Section>

      {/* Performance */}
      <Section label="06 · Performance" title="Measured">
        <p className="max-w-2xl text-lg leading-relaxed">
          Lighthouse runs against the live site showed the analytics library blocking the page: on phones,
          the case study page had 1.2 s of blocking time, most of it from a single PostHog task during
          page load.
        </p>
        <p className="mt-4 max-w-2xl leading-relaxed">
          Two changes: PostHog now loads after the page has loaded and the browser is idle, with events
          queued until then; and it uses PostHog&rsquo;s slim build with unused add-ons off, which cuts
          its code from 368 KB to 154 KB.
        </p>
        <div className="mt-8">
          <Table
            head={["Page", "Score (phone)", "Blocking time", "Largest paint"]}
            rows={[
              ["Home", "100", "20 ms", "0.9 s"],
              ["/voidauto", "100", "20 ms", "0.9 s"],
              ["/how-this-site-was-built", "100", "50 ms", "0.9 s"],
            ]}
          />
        </div>
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-mute">
          After both changes, measured with PageSpeed Insights, which runs Lighthouse on Google&rsquo;s
          servers (mobile, November 2026). Accessibility, best practices and SEO: 100 on every page.
          Runs on my own machine varied too much to compare (152 to 1,499 ms on the same page), so the
          final numbers come from PageSpeed Insights.
        </p>
      </Section>

      {/* AWS mapping */}
      <Section label="07 · On AWS" title="How it would map">
        <p className="max-w-2xl text-lg leading-relaxed">
          The site runs on free hosts. On AWS, each host would be replaced by an equivalent service.
          This migration hasn&rsquo;t been done; the table is a plan.
        </p>
        <div className="mt-8">
          <Table
            head={["Today", "On AWS", "What changes"]}
            rows={[
              ["Vercel", "S3 + CloudFront (or Amplify Hosting)", "Static pages from S3, served through the CDN"],
              ["Render", "ECS on Fargate behind a load balancer", "The API in a container; health checks on /health"],
              ["Neon", "RDS for PostgreSQL", "Same schema and migrations; only DATABASE_URL changes"],
              ["Resend", "SES", "Swap one HTTP call for the SES API"],
              ["Host dashboards", "Secrets Manager / Parameter Store", "Secrets injected at runtime"],
              ["In-memory rate limit", "ElastiCache (Redis)", "Needed once there's more than one API instance"],
            ]}
          />
        </div>
      </Section>

      {/* Call to action */}
      <section className="border-t border-rule py-16 sm:py-24">
        <p className="max-w-2xl text-2xl leading-snug">
          The full decision log, event schema and performance notes are in the repository.
        </p>
        <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4 font-mono text-sm uppercase tracking-widest">
          <a href={REPO} className="underline decoration-mute underline-offset-8 hover:decoration-foreground">
            Source on GitHub ↗
          </a>
          <Link href="/#contact" className="text-mute underline decoration-rule underline-offset-8 hover:text-foreground">
            Get in touch →
          </Link>
        </div>
      </section>
    </main>
  );
}
