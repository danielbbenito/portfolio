// Live analytics numbers for the build-notes page, read from PostHog's query API.
//
// Runs only on the server (Vercel). The personal API key has no NEXT_PUBLIC_ prefix,
// so Next.js never puts it in browser code. The result is cached and refreshed in the
// background at most every 10 minutes, so visitors download no extra code and PostHog
// gets at most a few requests an hour, however many people open the page.

import { cacheLife } from "next/cache";

export type LiveStats = {
  visits7d: number;
  visits30d: number;
  caseStudyVisitors30d: number;
  contactVisitors30d: number;
  resumeDownloads30d: number;
  updatedAt: string; // ISO time the numbers were fetched
};

// Only the live site counts: local dev and preview deployments use other hosts.
const SITE_HOST = "danielbbenito.vercel.app";

// One query for every number. A "visitor" is one PostHog distinct_id; PostHog runs
// cookieless here, so each new visit (not each person) counts once.
const QUERY = `
SELECT
  uniqIf(distinct_id, event = '$pageview' AND timestamp >= now() - INTERVAL 7 DAY),
  uniqIf(distinct_id, event = '$pageview'),
  uniqIf(distinct_id, event = 'case_study_opened'),
  uniqIf(distinct_id, event = 'contact_submitted'),
  countIf(event = 'resume_downloaded')
FROM events
WHERE timestamp >= now() - INTERVAL 30 DAY
  AND properties.$host = '${SITE_HOST}'
`;

// Returns null when PostHog isn't configured (local dev, previews) or the query fails;
// the page then says the numbers are unavailable instead of breaking.
export async function getLiveStats(): Promise<LiveStats | null> {
  "use cache";
  // Refresh in the background after 10 minutes; keep the last result up to a day.
  cacheLife({ stale: 300, revalidate: 600, expire: 86400 });

  const key = process.env.POSTHOG_PERSONAL_API_KEY;
  const projectId = process.env.POSTHOG_PROJECT_ID;
  const host = process.env.POSTHOG_API_HOST ?? "https://us.posthog.com";
  if (!key || !projectId) return null;

  try {
    const res = await fetch(`${host}/api/projects/${projectId}/query/`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query: { kind: "HogQLQuery", query: QUERY }, name: "portfolio live stats" }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error(`PostHog query failed: ${res.status}`);
      return null;
    }
    const data = (await res.json()) as { results?: unknown[][] };
    const row = data.results?.[0];
    if (!row || row.length < 5) return null;
    const [visits7d, visits30d, caseStudyVisitors30d, contactVisitors30d, resumeDownloads30d] =
      row.map((v) => Number(v) || 0);
    return {
      visits7d,
      visits30d,
      caseStudyVisitors30d,
      contactVisitors30d,
      resumeDownloads30d,
      updatedAt: new Date().toISOString(),
    };
  } catch (err) {
    console.error("PostHog query failed:", err);
    return null;
  }
}
