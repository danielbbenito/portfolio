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

**After (live):** _to measure once deployed, same method._
