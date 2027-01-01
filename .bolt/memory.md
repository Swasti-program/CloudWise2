# Project memory

## Product intent & audience

- CloudWise: cloud-cost estimation & education tool aimed at beginners (likely students; includes campus/ABES-specific rate cards and College ERP template).
- Core flows: workload cost estimation, scenario management, elastic scaling simulation with SLA-breach detection, reserved/on-demand plan finder with break-even chart, service-model recommendation, PDF export.
- Fully self-contained: runs offline, zero environment variables, no external APIs or cloud database.

## Brand personality & voice

- Educational and approachable; recommendations include plain-English reasons.
- Dashboard-style product feel (9 pages, sidebar navigation).

## Visual design & UX direction

- Dark navy + cyan dashboard theme; sidebar navigation across ~9 pages.
- Workload form keeps essentials: users, storage, data transfer, OS control, campus-only data, 24-hour traffic pattern with preset templates (College ERP, Food Delivery, E-commerce, Custom).
- PDF export via browser print.
- Preserves existing UI/design per user requirement — avoid visual or feature changes when refactoring.

## Decisions, constraints & rationale

- Supabase fully removed (package, client, config, migrations, env vars) per user request; project must build and run with zero configuration.
- Saved scenarios migrated to browser localStorage; save/open/delete/share preserved. `/scenario/[id]` share links only work within the same browser.
- Recommendation engine simplified: OS control → IaaS; campus data → PaaS + Hybrid; otherwise → SaaS + Public.
- AI assistant feature removed (depended on external API) to keep the app fully offline; user accepted this trade-off.
- Health endpoint `/api/estimate` and `/health` retained; commit-hash env optional with "local-dev" fallback.
- Known fixed pitfalls: About page must be a client component (navigation buttons); scenario page needed a type import. Keep `"use client"` handling correct in Server Component context.
- Exact ABES rate-card cost calculations must be preserved.
- Do not delete or recreate the project; no existing working feature may be removed.

## Open questions & assumptions

- Assume single-device usage is acceptable for scenario persistence (localStorage only, no sync).
- Shareable scenario links degrade outside the original browser — is a cloud sync alternative wanted later?
- Whether the removed AI assistant should return as a local/heuristic feature is undecided.
- Deployed production environment and hosting target not yet specified.