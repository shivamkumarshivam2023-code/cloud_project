# CloudWise — ABES Cloud Hackathon 2026 (Problem 2)

**Project overview:** CloudWise advises startups on cloud models, costs and elasticity.

> Replace `Your Name` and `Your Roll Number` below before submission. This project is an individual-work starter implementation; review, test, understand and commit it from your own GitHub account.

## 1. Project overview
- **Project name:** CloudWise
- **Student name:** Your Name
- **University roll number:** Your Roll Number
- **Problem chosen:** 2 — CloudWise
- **Summary (15 words or fewer):** A workload advisor comparing cloud models, monthly costs and elastic scaling trade-offs.

## 2. System parameters
All hackathon system parameters are centralized in `lib/config.ts`:

| Parameter | Value |
|---|---:|
| Target utilisation | 70% per instance |
| Minimum instances | 1 at every hour |
| Scale-up delay | 1 hour; new instance serves from next hour |
| Month | 30 days / 720 hours |

Formula: `instances = max(1, ceil(requests_per_second / (instance_capacity × 0.70)))`.

## 3. Technical architecture
See `docs/architecture.png`.

- **Frontend:** Next.js App Router + React + Recharts, deployed on Vercel Hobby (PaaS).
- **Backend:** Next.js route handlers/serverless functions on Vercel (PaaS).
- **Database:** Neon Postgres (managed database / PaaS). Configure `DATABASE_URL` for durable saved scenarios. Without it, local demo mode uses process memory and is not durable/shareable across restarts.
- **Object storage:** Not required by this implementation.
- **Service model:** The application itself is delivered as a web application (SaaS to its end users); its deployment layers use managed PaaS/serverless services.

## 4. Proof of zero cost
Recommended free-tier stack: Vercel Hobby + Neon Free. Confirm current eligibility and limits using your college account before deployment. **No credit/debit card must be entered and no paid plan may be started.** If any platform asks for a card, stop and choose another approved free option. This README is a declaration template: the student must only confirm this statement after personally verifying their account setup.

## 5. Scaling to 800 users
The workload form includes a user count; the default demonstration is 800 users. If 800 users arrive simultaneously, the first bottleneck depends on the traffic rate, selected hosting tier, database connection/query load and free-tier quotas. The estimator sizes compute against the entered requests/second, not user count alone. Serverless concurrency/scale-out can add application instances, while Neon scales compute within its free limits; database connections, query throughput and free-tier quotas may become the first constraints. Use connection pooling, stateless API handlers, indexed queries and load testing. The one-hour scale-up delay in this assignment is explicitly simulated and may show SLA breach hours.

## 6. Setup and API

### Local setup
1. Install Node.js 20 or later.
2. Copy `.env.example` to `.env.local`.
3. Set `DATABASE_URL` to a Neon Postgres connection string for durable scenario storage (optional for demo mode).
4. Replace `STUDENT_NAME`, `ROLL_NUMBER`, and `SECTION` values.
5. Run:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Environment variables
- `DATABASE_URL` — Neon Postgres connection string; optional only for local demo mode.
- `STUDENT_NAME` — student name (documentation/submission metadata).
- `ROLL_NUMBER` — roll number returned by `/health`.
- `SECTION` — class section.
- `NEXT_PUBLIC_APP_URL` — public app URL.
- `VERCEL_GIT_COMMIT_SHA` / `COMMIT_SHA` — optional commit identifier for health output; Vercel provides the former automatically.

### API endpoints
- `POST /api/estimate` — accepts workload JSON and returns recommendation, five-model cost breakdown, scaling diagnostics, break-even series and mixed plan.
- `GET /health` — returns `{ "status":"ok", "roll_no":"...", "problem":2, "commit":"..." }`.
- `POST /api/scenarios` — saves an estimated scenario and returns its shareable `/scenario/{id}` path.
- `GET /api/scenarios` — lists up to 50 saved scenarios.
- `GET /api/scenarios/{id}` — fetches a saved scenario.

Example estimate request:

```json
{
  "name": "College ERP",
  "users": 800,
  "traffic": [8,6,5,4,4,8,18,35,55,70,82,90,88,84,78,85,95,80,55,35,24,18,13,10],
  "storageGb": 250,
  "dataOutGb": 120,
  "needsOsControl": false,
  "dataMustStayOnCampus": false
}
```

## 7. Important links
- Live demo: `ADD_DEPLOYED_FRONTEND_URL`
- Health endpoint: `ADD_DEPLOYED_URL/health`
- GitHub repository: `ADD_PUBLIC_GITHUB_REPOSITORY_URL`
- Demo video (2–3 minutes): `ADD_UNLISTED_VIDEO_URL`

## 8. Declaration
I declare this is my own individual work, completed within the hackathon window, and I can explain every part. AI tools used: ChatGPT for project scaffolding, code drafting and documentation; all generated code must be reviewed, tested, understood and adapted by me before submission.

---

## Cost model notes
The ABES rate card is fictional. The 24-hour curve repeats for 30 days. Compute, storage and transfer are shown separately. On-demand IaaS selects the smallest VM size that can serve the peak at 70% utilisation and applies the one-hour scale-up delay. Reserved IaaS reserves the peak count for 720 hours at 40% off. PaaS uses ₹6/hour instances at 150 req/s capacity and the same one-hour delay. SaaS is ₹150/user/month. On-premise is ₹2,40,000 amortised over 36 months plus ₹3,000/month upkeep. The fixed-provisioning baseline is sized to peak IaaS demand.

## Testing checklist
- [ ] `npm run build` succeeds.
- [ ] `POST /api/estimate` returns 200 for the example payload and 400 for invalid traffic length.
- [ ] `/health` returns status, roll number, problem number and commit.
- [ ] Set `DATABASE_URL`; save a scenario, restart/redeploy and verify `/scenario/{id}` still loads.
- [ ] Verify all 24 traffic values and 70% utilization edge cases.
- [ ] Verify peak traffic, scale-up breach hours, cost components and mixed-plan result.
- [ ] Deploy on a permitted free tier without entering a card; keep live for 7 days.
- [ ] Make regular commits from your own GitHub account during the 48-hour window; do not push after deadline.
