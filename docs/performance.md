# Performance

Measured, not guessed. Each number is the **median of 3 Lighthouse 13.6 runs** against the live site (`danielbbenito.vercel.app`), run from my machine with Lighthouse's default throttling (mobile = simulated mid-range phone on slow 4G; desktop preset for desktop).

## Baseline: 2026-11-29, before any optimisation

Live build: PR #11 (analytics), PostHog loaded in `instrumentation-client`, before the page becomes interactive.

| Page | Device | Perf | LCP | TBT | CLS | Weight |
|---|---|---|---|---|---|---|
| `/` | mobile | 98 | 1.78 s | 67 ms | 0 | 655 KB |
| `/` | desktop | 100 | 0.40 s | 0 ms | 0 | 659 KB |
| `/voidauto` | mobile | **75** | 1.11 s | **1,235 ms** | 0 | 521 KB |
| `/voidauto` | desktop | 86 | 1.88 s | 130 ms | 0 | 3,889 KB |

Accessibility, Best Practices and SEO were 100 on every run.

LCP = when the main content appears. TBT (Total Blocking Time) = how long the page can't respond to taps while it loads. CLS = how much the layout jumps.

**Finding:** on `/voidauto` mobile, one script ran a single 0.8–1.0 s task about 3 s into the load. It was the PostHog chunk (126 KB compressed, 369 KB of code), including its heatmap, dead-click and web-vitals add-ons. The site uses none of those.

**Desktop weight on `/voidauto`** is mostly the 3.3 MB overview video, which starts because it's on screen at load. That is the case study's main content, so it stays (noted as a trade-off, not fixed).

**Could not reproduce locally:** the same build served from my machine (`next start`) showed 0 ms TBT before and after, so local runs aren't used as evidence. Before/after comparisons use the live site only.

## Change 1: load PostHog after the page is idle

- PostHog's library is now imported only after the `load` event, when the browser is idle (`requestIdleCallback`). Events tracked before then are queued and sent once it's ready.
- Unused add-ons switched off: heatmaps, dead clicks, web-vitals capture, exception capture, web experiments, feature-flag requests.

**After (live, 2026-11-29, PR #12):**

| Page | Device | Perf | LCP | TBT | CLS | Weight |
|---|---|---|---|---|---|---|
| `/` | mobile | 98 → **100** | 1.78 → 1.00 s | 67 → 73 ms | 0 | 655 → 638 KB |
| `/` | desktop | 100 → 100 | 0.40 → 0.36 s | 0 → 0 ms | 0 | 659 → 643 KB |
| `/voidauto` | mobile | 75 → **93** | 1.11 → 0.97 s | **1,235 → 310 ms** | 0 | 521 → 504 KB |
| `/voidauto` | desktop | 86 → **98** | 1.88 → 0.69 s | 130 → 83 ms | 0 | 3,889 → 3,880 KB |

Accessibility, Best Practices and SEO stayed at 100.

Method difference: the "after" runs blocked PostHog's event-sending address (`us.i.posthog.com`) so the test visits wouldn't count as real ones in analytics. PostHog's library and settings still loaded from its asset server as before. Sending events is network work, not main-thread work, so it shouldn't affect TBT. It's noted here for completeness.

**Remaining:** 310 ms TBT on `/voidauto` mobile, which is still above Lighthouse's 200 ms "good" mark. Next candidates, measured before changing anything: React hydration of the page itself, and the overview video starting at load.

## Launch check: 2026-11-29 (live, after PRs #14 and #15)

Median of 3 runs, mobile, same method.

| Page | Perf | TBT | CLS | Weight | Runs (TBT) |
|---|---|---|---|---|---|
| `/` | 100 | 74 ms | 0.052 | 645 KB | 78 / 74 / 64 |
| `/voidauto` | 78 | **985 ms** | 0 | 504 KB | 985 / 1,024 / 772 |
| `/how-this-site-was-built` | 81 | 800 ms | 0 | 428 KB | 101 / 923 / 800 |

Accessibility, Best Practices and SEO: 100 on all three pages. (The 404 page can't be scored: Lighthouse stops on a 404 status, which is the correct response for that page.)

**Finding:** the 310 ms result above didn't hold. The deferred PostHog chunk (368 KB of code) still runs one 0.4–1.0 s task. Deferring it changes *when* that task runs, and whether it lands inside Lighthouse's blocking-time window varies from run to run (the build-notes page swung from 101 to 923 ms). The 310 ms median was a favourable set of runs, not a stable result. An earlier single run also showed CPU load on the test machine inflating results, so these runs were made with the local dev server stopped.

**Change 2:** import PostHog's "slim" build (`posthog-js/dist/module.slim`), which leaves out add-ons the site doesn't use. The PostHog chunk drops from 368 KB to 154 KB of code. Preview deployments don't load PostHog, so this can only be measured live after merging.

**After change 2 (live, PR #16):**

Local Lighthouse, 5 runs per page, mobile:

| Page | Median TBT | Runs (TBT) |
|---|---|---|
| `/` | 983 ms | 546 / 899 / 1,093 / 982 / 997 |
| `/voidauto` | 929 ms | 1,139 / 1,499 / 600 / 929 / 152 |
| `/how-this-site-was-built` | 1,472 ms | 1,072 / 2,404 / 912 / 1,472 / 2,609 |

The PostHog task itself shrank to 230–260 ms (from 400–1,000 ms). The largest blockers in these runs were React and Next.js framework chunks, which took 400–800 ms here and under 300 ms in earlier runs, with no change to that code. The home page, unchanged apart from analytics, went from 74 ms to 983 ms. Conclusion: local runs on this machine are too noisy to compare. Lighthouse's simulated mobile CPU scales whatever the local machine is doing.

**PageSpeed Insights (Lighthouse on Google's servers), mobile, 2026-11-29, one run per page:**

| Page | Perf | TBT | LCP | CLS |
|---|---|---|---|---|
| `/` | 100 | 20 ms | 0.9 s | 0 |
| `/voidauto` | 100 | 20 ms | 0.9 s | 0 |
| `/how-this-site-was-built` | 100 | 50 ms | 0.9 s | 0 |

Accessibility, Best Practices and SEO: 100 on each. These are the numbers quoted on the site and in the résumé. There's no PageSpeed Insights "before" run, so the public claim is the current result, not a before/after.

**Method from here:** measure with PageSpeed Insights (or the PSI API with a key) instead of local Lighthouse, and record several runs.

Home page CLS per run: 0.001 / 0.052 / 0.052. In the 0.052 runs the `#work` section moved down, most likely when the web font swapped in and the intro text above it grew taller (Lighthouse names the font file as the cause in run 1). Under Lighthouse's 0.1 "good" threshold; not changed.
