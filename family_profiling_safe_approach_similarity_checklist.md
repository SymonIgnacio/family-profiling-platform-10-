# Family Profiling Safe Approach Similarity Checklist

Source reference: `family_profiling_safe_approach_outline_and_plan.md`

Legend:
- `[x]` Similar / implemented in current system
- `[-]` Partial / present but not fully aligned
- `[ ]` Not yet evident in current system
- `[>]` Current system already goes beyond the original outline

## Overall result

The current system is now **strongly similar to the safe-approach outline while still being more advanced than it in several operational areas**.

What now matches strongly:
- manual household intake aligned to the profiling workflow
- structured household, member, section, consent, and review data modeling
- multi-sheet XLSX preview and commit import flow
- explicit reviewer queue with approve and return actions
- correction-draft and resubmission workflow
- descriptive analytics page plus operational dashboard
- role-based authentication, admin role management, and visible audit surfaces

What is still only partial:
- CSV uploads can be previewed and validated, but full commit/persistence is still workbook-first rather than CSV-parity
- rollout documentation, field dictionary, and pilot outputs are not yet evident in the repo
- runtime schema application still depends on a successful `db:push` against a running MySQL instance

What already exceeds the outline:
- rule-based risk scoring
- vulnerability flags
- referrals
- follow-up tracking
- household 360 view
- analyst masking and access-aware PII controls
- urgent queue and data-quality watchlist behavior

## Summary table

| Status | Meaning | Main findings in current system |
| --- | --- | --- |
| Matched | Clearly aligned with the outline | Manual intake, household/member data model, consent capture, XLSX import commit flow, review queue, descriptive analytics page, export, authentication, role-based access, admin surfaces, audit surfaces |
| Partial | Present but not fully aligned with the broadest interpretation of the outline | CSV import parity, formal field dictionary and user guides, pilot/rollout artifacts, live schema application where MySQL is not running |
| Missing | Not yet evident from the current repo state | Pilot findings and finalized rollout documentation |
| Beyond outline | Already more advanced than the original plan | Risk engine, critical flags, referrals, follow-ups, Household 360, PII masking, urgent queue, data-quality watchlist, automatic `UNDER_REVIEW` escalation |

## 1. Safe approach phases

- `[x]` Phase 1 strict digital capture exists.
- `[x]` The intake form is clearly structured around the profiling workflow.
- `[x]` CSV/XLSX-based data handling exists.
- `[x]` Full multi-sheet XLSX import into the system is implemented in code.
- `[-]` Full CSV commit parity is not implemented; CSV remains preview/validation oriented.
- `[x]` Basic dashboard and summary analytics exist.
- `[>]` Phase 2-style smart features already exist beyond the original Phase 1 baseline.

## 2. System purpose and direction

- `[x]` The app is a family profiling data management and analytics system.
- `[x]` It stores household and family member records in one system.
- `[x]` It supports structured data organization and reporting.
- `[x]` It is clearly intended for planning, review, and analytics.

## 3. Users and roles

- `[x]` Encoder-like role exists.
- `[x]` Admin role exists.
- `[x]` Decision-maker / analyst-style roles exist.
- `[x]` Supervisor/reviewer workflow exists through reviewer-capable roles and a dedicated review screen.
- `[x]` Role-based access is implemented.
- `[x]` User-account management screens are visible.
- `[-]` Role names differ from the outline wording because review power is granted through the current app roles rather than a separate `Supervisor` role label.

## 4. Core entities

- `[x]` Household entity exists.
- `[x]` Family member entity exists.
- `[x]` Household conditions / housing-sanitation entity exists.
- `[x]` Health and nutrition entity exists.
- `[x]` Education and livelihood entity exists.
- `[x]` Social participation entity exists.
- `[x]` Consent entity exists.
- `[x]` Dashboard summary / analytics layer exists.
- `[x]` Visit / encoding record behavior is represented through versioned profiles, timestamps, encoder assignment, status, and review state.
- `[x]` Review record now exists explicitly through `ProfileReview`.
- `[>]` Referral and follow-up entities exist beyond the original Phase 1 baseline.
- `[>]` Assistance records and casework-oriented entities exist beyond the original baseline.

## 5. End-to-end functions

- `[x]` Captures family profiling data digitally.
- `[x]` Supports manual encoding.
- `[x]` Supports multi-sheet XLSX preview and import commit.
- `[-]` Supports CSV validation/preview, but not full CSV commit parity.
- `[x]` Validates required data for intake submission.
- `[x]` Validates workbook structure and row-level issues for spreadsheet uploads.
- `[x]` Stores structured records in database-backed models.
- `[x]` Produces dashboards and household-level analytics views.
- `[x]` Supports explicit review and correction workflow.
- `[>]` Supports risk scoring and follow-through operations.

## 6. Spreadsheet workflow

- `[x]` Multi-sheet workbook template exists.
- `[x]` Separate sheet contracts exist for `Households`, `Members`, and `Profiles`.
- `[x]` CSV export exists.
- `[x]` XLSX export exists.
- `[x]` Workbook preview checks required sheets/columns and row-level issues.
- `[x]` Actual bulk import persistence from workbook into the repository layer is implemented for multi-sheet XLSX.
- `[-]` CSV uploads are still preview/validation only rather than full commit flow.
- `[-]` The outline recommends more normalized optional section datasets; the current workbook import is structured, but intentionally simpler.

## 7. Dashboard and analytics focus

- `[x]` Household overview style metrics exist.
- `[x]` Risk by barangay exists.
- `[x]` Status mix, activity, assistance mix, and data-quality dashboards exist.
- `[x]` Household-specific detail analytics exist through the Household 360 page.
- `[x]` Housing/environment, health/nutrition, education/livelihood, and social participation/inclusion are exposed on a dedicated descriptive analytics page.
- `[>]` The dashboard layer is more operational than the outline, with urgent queues, review pressure, referrals, and follow-up context.

## 8. Modules comparison

- `[x]` Authentication and user access module exists.
- `[x]` Household encoding module exists.
- `[x]` Family member encoding module exists.
- `[-]` CSV/XLSX import module is fully implemented for XLSX and only partially aligned for CSV.
- `[x]` Data validation module exists.
- `[x]` Record review module exists with explicit approve/return actions.
- `[x]` Dashboard and analytics module exists.
- `[x]` Export and reporting module exists.
- `[x]` Audit and activity logs are visible through the admin surface.

## 9. Development plan alignment

- `[x]` Form-to-data mapping appears substantially implemented.
- `[x]` Data model design is implemented in Prisma schema and TypeScript domain types.
- `[x]` Spreadsheet template design is implemented.
- `[x]` Encoding interface design is implemented.
- `[x]` Import and validation design is implemented for the workbook-first flow.
- `[x]` Dashboard design is implemented.
- `[-]` Testing and pilot rollout deliverables are not evident from the repo state.

## 10. Final similarity judgment

- `[x]` Similar in overall goal and core structure.
- `[x]` Similar in manual data capture approach.
- `[x]` Similar in structured household/member data modeling.
- `[x]` Similar in dashboard/reporting intent.
- `[-]` Similar in spreadsheet workflow, with the remaining limitation that CSV is not a full commit format.
- `[x]` Similar in review workflow, with explicit reviewer actions now present.
- `[>]` More advanced than the outline in risk flags, referrals, follow-ups, and Household 360 operations.

## Practical conclusion

If this checklist is used to judge similarity with the current system:

- The system is aligned with the outline's main direction.
- The system is no longer only a strict Phase 1 build because several advanced features remain active.
- The earlier major gaps of workbook import persistence and explicit reviewer workflow have been addressed in code.
- The most concrete remaining alignment gaps are now CSV commit parity, rollout documentation, pilot validation, and applying the latest Prisma schema to a running database.

## 11. Existing features in the current system that are not explicitly covered by the original outline

These are features already present in the system that the original outline did not fully describe or emphasize:

- `[>]` Household 360 page combining profile summary, roster, risk, assistance, referrals, follow-ups, completeness, and last-contact context
- `[>]` Access-aware masking of household and member PII for analyst-style users
- `[>]` Rule-based vulnerability scoring with domain scores and critical flags
- `[>]` Automatic intake status escalation to `UNDER_REVIEW` for high-risk households
- `[>]` Operational dashboard design focused on urgent queue, review pressure, watchlist issues, and action routing
- `[>]` Data-quality monitoring features such as completeness scoring and issue surfacing before export/use
- `[>]` Assistance history tracking attached to household records
- `[>]` Referral tracking attached to household records
- `[>]` Follow-up tracking attached to household records
- `[>]` Real Prisma-backed persistence layer for households, profiles, members, referrals, follow-ups, consent, and related records
- `[>]` Credentials-based authentication using NextAuth with role-bearing sessions
- `[>]` Role-scoped permissions affecting visibility and export behavior
- `[>]` Intake draft autosave/local draft workflow before final submission
- `[>]` Correction-draft workflow for returned profiles
- `[>]` Strong consent enforcement including privacy notice, certification, and explicit interviewee/interviewer signature checkpoints
- `[>]` More operations-oriented implementation than the original descriptive Phase 1 outline

## 12. Added note after recheck

This checklist was originally written when the current system still had clear alignment gaps in import persistence, reviewer workflow, and visible governance pages.

After recheck, the system should now be understood as:

- aligned with the outline in core profiling, review, data structure, and descriptive analytics goals
- partially incomplete only in CSV commit parity and non-code rollout materials
- already more advanced in risk operations, case-oriented tracking, permissions, and monitoring

## 13. Remaining concrete gaps after implementation

- `[-]` CSV files can be previewed and validated, but workbook commit remains the primary persistence path
- `[-]` The latest Prisma schema still needs to be applied to a running MySQL database if that environment has not yet been updated
- `[ ]` Field dictionary, import guide, reviewer guide, encoder guide, and pilot findings are not yet present as finalized project documents

## Evidence checked in current system

- `family_profiling_alignment_plan.md`
- `src/components/intake/intake-form.tsx`
- `src/app/intake/page.tsx`
- `src/app/api/intake/submit/route.ts`
- `src/lib/validation.ts`
- `src/lib/domain.ts`
- `src/lib/workbook.ts`
- `src/lib/imports.ts`
- `src/app/api/import/preview/route.ts`
- `src/app/api/import/commit/route.ts`
- `src/app/api/templates/family-profiling/route.ts`
- `src/app/api/export/households/route.ts`
- `src/app/page.tsx`
- `src/app/analytics/page.tsx`
- `src/app/reviews/page.tsx`
- `src/app/admin/page.tsx`
- `src/app/households/[id]/page.tsx`
- `src/components/imports/import-console.tsx`
- `src/components/app-shell.tsx`
- `src/lib/dashboard.ts`
- `src/lib/repository.ts`
- `src/lib/auth.ts`
- `src/lib/permissions.ts`
- `src/lib/risk.ts`
- `prisma/schema.prisma`
