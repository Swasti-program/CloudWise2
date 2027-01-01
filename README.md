# CloudWise — AI-Powered Cloud Service Model and Cost Advisor

ABES Engineering College Cloud Hackathon 2026, Problem 2.

CloudWise helps startups decide which cloud service model (IaaS, PaaS, SaaS) and deployment
model (Public, Private, Hybrid, Community) fits their workload, with exact simulated monthly
costs from the ABES Cloud rate card and an elastic scaling simulator.

## Run

```bash
npm install
npm run dev
```

No environment variables are required — saved scenarios are stored in the browser's
localStorage, so the app runs out of the box and deploys to Vercel's free tier as-is.

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Dashboard — savings, recommendation, cost, users, workload overview, quick access to saved scenarios |
| `/calculator` | Workload input form + Calculate Recommendation |
| `/recommendations` | Service/deployment model recommendation with reasons |
| `/cost-comparison` | All five plans compared, plus on-premise break-even chart |
| `/scaling-simulator` | Elastic scaling vs fixed provisioning, mixed reserved + on-demand plan |
| `/scenarios` | Saved scenarios (save, open, delete, share link) |
| `/compare` | Side-by-side comparison of any two saved scenarios |
| `/scenario/[id]` | Shareable scenario detail page |
| `/how-we-decide` | Every recommendation and calculation rule explained |
| `/about` | About the project |

## API

### `POST /api/estimate`

Accepts a workload JSON body and returns the full cost breakdown:

```json
{
  "numUsers": 500,
  "storageGb": 100,
  "transferGb": 200,
  "osControl": false,
  "campusOnly": false,
  "traffic": [5, 3, 2, "... 24 values total"]
}
```

Returns the five plan costs (compute / storage / transfer / total), the cheapest plan,
monthly savings vs the most expensive plan, and the recommendation with reasons.
Invalid input returns HTTP 400 with an `error` message.

### `GET /health`

```json
{ "status": "ok", "rollNumber": "230031008", "problemNumber": 2, "gitCommitHash": "..." }
```

`GIT_COMMIT_SHA` is injected at build time when deployed; locally it reports `local-dev`.

## Rate card (fictional ABES Cloud)

- IaaS Small/Medium/Large VM: ₹4/hr (100 req/s), ₹8/hr (200 req/s), ₹16/hr (400 req/s)
- Reserved IaaS: 40% discount, billed 720 hrs/month
- PaaS: ₹6/hr per instance, 150 req/s each
- SaaS: ₹150 per user per month, unlimited capacity
- On-premise: ₹2,40,000 one-time over 36 months + ₹3,000/mo power & upkeep
- Storage ₹2/GB/mo, data transfer out ₹5/GB

Scaling: instances = ceil(req/s ÷ (capacity × 0.70)), minimum 1, one-hour scale-up delay.
All rates and parameters live in `lib/cloudwise/config.ts`.
