# CredRise: Credit Health & Improvement Platform

Project for **Sure Financial**: *"Create a Solution That Helps Users Improve Their Credit Score"*.
Author: Yug Morzaria · SAP ID 70362300036 · Roll No E038 · BTech CSBS.

CredRise is a React + TypeScript web app that helps users understand their credit health, see what holds it back, test hypothetical decisions and follow a personalised 30/60/90-day plan. **It is an educational prototype. It does not connect to any credit bureau and its score is not an official CIBIL score.**

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build to dist/
npm test           # unit tests for the scoring, calculator, simulator, etc.
```

Requires Node 20+. No API keys or backend needed.

## Features

| Page | What it does |
|---|---|
| Landing | Product intro, live dashboard preview (computed from sample data), verified-vs-illustrative facts, disclaimer |
| Assessment | 3-step validated form (10 inputs). The official score is optional (300-900) |
| Dashboard | Animated gauge, band, utilization, five component indicators, risks, expandable recommendations, score explanation table. Official score is shown separately |
| Utilization Planner | `utilization = outstanding ÷ limit × 100`, `target balance = limit × target%`, `repayment = max(0, outstanding − target)`, before/after meters, INR formatting |
| Simulator ("Digital Twin") | Hypothetical actions run through the *same* scoring function; baseline vs simulated, component deltas, explanation, reset |
| Roadmap | Personalised 30/60/90-day tasks, completion %, saved locally |
| Error Radar | Checklist of six possible report issues (user-confirmed only) + dispute steps |
| Tracker | Daily habit log, 7-day chart, streak (no reward for borrowing) |

Other: reduced-motion support (`MotionConfig` + CSS), keyboard/ARIA-friendly controls, responsive down to iPhone width, hash routing (no server config needed).

## Project structure

```
src/
  types/        shared TypeScript types
  lib/          scoring.ts · calculator.ts · simulator.ts · recommendations.ts · roadmap.ts · validation.ts · storage.ts (+ lib.test.ts)
  utils/        formatting, clamp, interpolation
  data/         sample assessment, radar items, habits, sources
  hooks/        useLocalStorage, useCountUp, useRoute, AssessmentContext
  components/   Logo, ui primitives, ScoreGauge, EmptyState
  layouts/      AppLayout (header, mobile nav, footer)
  pages/        Landing, Assessment, Dashboard, Calculator, Simulator, Roadmap, Radar, Tracker
```

Scoring, recommendation, simulation, calculator and persistence logic are pure TypeScript modules with no UI imports.

## Scoring methodology, CredRise Illustrative Credit Health Score (0-1000)

> This score is a demonstration of credit-health assessment. It does not reproduce CIBIL or any other credit bureau's scoring model. Actual credit scores depend on proprietary bureau methodologies and lender-reported information.

The model is deterministic and rule-based. Each component gets a 0-100 rating; the total is `Σ rating × weight × 10`, rounded.
**The weights are proposed for this demonstration. They are NOT official CIBIL weightings.**

| Component | Weight | Rating rule (0-100) |
|---|---:|---|
| Payment Behavior | 40% | Missed payments in 12 months: 0→100, 1→70, 2→50, 3→35, 4→22, 5+→12. Any overdue payment subtracts 30 (floor 0) |
| Credit Utilization | 25% | Piecewise-linear on utilization %: 0-10%→100, 30%→80, 50%→55, 75%→30, 100%→10, ≥150%→0. No card limit → neutral 55 (flagged "estimated") |
| Credit History Length | 15% | Piecewise-linear on oldest-account age: 0y→15, 1y→30, 3y→55, 5y→75, 8y→90, 12y+→100. Missing → neutral 55 |
| Recent Enquiries (6 mo) | 10% | 0→100, 1→90, 2→75, 3→55, 4→40, 5→25, 6+→10 |
| Account Management & Monitoring | 10% | Up to 60 pts for a manageable account count (2-3 best; 0 or 7+ lowest) + 40 pts if the user reviewed their credit report recently |

Bands: ≥800 Excellent · ≥650 Good · ≥500 Fair · ≥350 Needs attention · below 350 At risk.
Component ratings: ≥80 Strong · ≥60 Good · ≥40 Fair · else Weak.

Design properties
- **One model everywhere**, dashboard, recommendations and simulator all call `computeScore()` in `src/lib/scoring.ts`.
- **Defensive**, `sanitize()` clamps negatives, floors counts and treats NaN as missing, so bad input never crashes or produces NaN.
- **Official score is never used**, it is displayed separately and has no effect on the illustrative score (unit-tested).
- **No guarantees**, copy says "improved by N points under this model", never "your CIBIL will rise".
- History rules never recommend opening accounts to lengthen history.

## Verified facts used (and where they come from)

- Credit scores in India are calibrated **300-900** across all credit information companies; scoring models are **proprietary** and RBI prescribes no methodology; scores consider multiple factors including payment history, debt level, recency/frequency of delinquency, *Lok Sabha Unstarred Question 4854 (23 Mar 2026), Ministry of Finance*.
- A discrepancy in a credit report can be raised with the CIC or the credit institution, who must update within **30 days**; CICs can correct data only after the lender certifies it; complaints can go to the **RBI Integrated Ombudsman** (cms.rbi.org.in); **₹100/day** compensation for delay beyond 30 days; **one free full credit report (incl. score) per calendar year**, same Lok Sabha answer and *RBI FAME (4th ed., Feb 2024), Message 3*.
- Repaying on time, borrowing within means, *RBI FAME*.

Sources:
1. https://www.rbi.org.in/CommonPerson/images/FAME202426022024.pdf
2. https://sansad.in/getFile/loksabhaquestions/annex/187/AU4854_wsWUy2.pdf?source=pqals
3. https://www.cibil.com/frequent-queries and https://www.cibil.com/faq-brochure, *these two pages returned HTTP 403 to automated fetching during development, so no claim in this project is cited to them specifically; please re-check them manually.*

The five commonly cited factors on the presentation (payment history, utilization, history length, credit mix, enquiries) follow general bureau consumer education; only payment history, debt level and delinquency are confirmed in the sources fetched. No official factor weights are claimed anywhere.

## Privacy

Assessment, simulator state, roadmap ticks, radar marks and habit logs are stored only in `localStorage` (keys prefixed `credrise:v1:`). No identifiers are collected. "Clear all saved data" in the footer wipes everything.

## Tests

`npm test` runs 17 Vitest unit tests covering utilization maths (incl. zero limit, negatives, invalid targets, over-limit), scoring bounds/determinism/missing data, simulator behaviour, recommendations, roadmap personalisation and form validation.

## Tech

React 19 · TypeScript · Vite · Tailwind CSS v4 · Framer Motion · Lucide React · Plus Jakarta Sans (bundled via Fontsource, no CDN).
Palette: `#e7fe9c` lime · `#100f0f` near-black · `#fefefe` white.
