# Family Profiling Alignment Plan

Purpose: keep the current system aligned with `family_profiling_safe_approach_outline_and_plan.md` without removing features that already go beyond the original Phase 1 baseline.

Related references:
- `family_profiling_safe_approach_outline_and_plan.md`
- `family_profiling_safe_approach_similarity_checklist.md`

## Current status after recheck

This file was originally written as a forward-looking plan.
After rechecking the codebase on March 25, 2026, most of the major alignment work has already been implemented.

The alignment plan is no longer mainly about "what to build first."
It is now mainly about:
- confirming what is already aligned
- identifying the remaining narrow gaps
- defining the final concrete closeout steps

## High-level result

The current system now has:
- manual intake aligned to the profiling form
- multi-sheet XLSX preview and commit import flow
- explicit reviewer queue with approve and return actions
- correction-draft and resubmission flow
- dedicated descriptive analytics page
- visible admin role management
- visible import history and audit/activity history
- retained advanced modules such as risk scoring, referrals, follow-ups, and Household 360

The remaining gaps are now:
- CSV files can be previewed and validated, but commit/import persistence is still workbook-first and not CSV-parity
- the latest Prisma schema still needs to be applied to a running MySQL instance if the local database has not yet been updated
- rollout documentation and pilot validation are still incomplete

## Alignment status by workstream

| Workstream | Status | Current position |
| --- | --- | --- |
| Manual intake | Implemented | Intake remains aligned to the profiling workflow and supports editable correction drafts |
| XLSX import | Implemented | Preview and commit flow exists for multi-sheet workbook import into persistence |
| CSV import | Partial | CSV is still validation/preview-oriented rather than full commit parity |
| Review workflow | Implemented | Reviewer queue, approve, return, reviewer notes, correction draft, and resubmission are all present |
| Descriptive analytics | Implemented | `/analytics` now exposes the descriptive domains while `/` stays operations-first |
| Admin and audit | Implemented | `/admin` exposes user roles, import history, and activity logs |
| Advanced modules overlay | Implemented | Risk, flags, referrals, follow-ups, masking, and Household 360 remain intact |
| Documentation and pilot | Partial | System behavior is aligned, but rollout materials and pilot artifacts are still not complete |

## Phase-by-phase recheck

## Phase 0. Alignment baseline and scope freeze

Status: mostly complete

Completed:
- [x] Treat the safe-approach outline as the official alignment baseline.
- [x] Confirm which existing features are core workflow features and which are advanced extensions.
- [x] Lock the review model as a separate review-state layer instead of overloading profile status.
- [x] Define the main workflow as intake/import -> review -> approve/return -> analytics -> advanced operations.

Still open:
- [ ] Publish a formal field dictionary document for the intake form and workbook structure.
- [ ] Publish a short written acceptance checklist for rollout signoff.

## Phase 1. Complete the spreadsheet import foundation

Status: substantially complete

Completed:
- [x] Add workbook upload preview before import commit.
- [x] Persist valid multi-sheet XLSX household, member, and profile rows into the database layer.
- [x] Enforce duplicate detection and row-level validation feedback.
- [x] Store import metadata such as file name, actor, counts, and failure summary.
- [x] Add a visible import result flow through preview and commit responses.

Still open:
- [ ] Decide whether CSV should remain preview/validation only or gain full commit parity with XLSX.
- [ ] Apply the latest Prisma schema to the running MySQL database where the app is deployed or tested.

Acceptance position:
- [x] A valid workbook can create household/member/profile records in persistence.
- [x] Invalid rows return actionable feedback.
- [x] Imports do not silently create duplicates.
- [x] Imported records flow into household views, analytics, and exports.

## Phase 2. Add explicit review and approval workflow

Status: complete for the current alignment target

Completed:
- [x] Add reviewer-facing queue pages for pending profiles.
- [x] Add reviewer actions for approve and return.
- [x] Add reviewer notes and return reasons visible in the workflow.
- [x] Add encoder correction-draft and resubmission flow.
- [x] Reflect review state in household views and analytics filters.
- [x] Keep profile status and review state as separate concepts.

Clarification:
- The earlier draft of this plan mentioned a possible `Keep under review` action.
- That is not required in the current implementation because pending review already remains in queue until the reviewer explicitly approves or returns it.

## Phase 3. Realign dashboards to the outline

Status: complete for the current alignment target

Completed:
- [x] Keep the current operational dashboard.
- [x] Add a dedicated descriptive analytics surface at `/analytics`.
- [x] Represent household overview, housing/environment, health/nutrition, education/livelihood, and social participation/inclusion.
- [x] Add descriptive filters for barangay, profile status, and review state.
- [x] Keep risk and operational pressure views as advanced overlays rather than replacing descriptive reporting.

Still open:
- [ ] Expand filters further if the project still needs explicit purok/date/category controls on the descriptive page.

## Phase 4. Add visible admin and audit surfaces

Status: complete for the current alignment target

Completed:
- [x] Add visible user/account administration screen.
- [x] Add visible import history.
- [x] Add visible audit/activity history.
- [x] Log export actions.
- [x] Log import, review, correction, and role-update actions.

Still open:
- [ ] Add configurable category-management screens only if that is still in project scope.

## Phase 5. Reconcile advanced features with the safe approach

Status: complete

Completed:
- [x] Keep risk scoring, critical flags, referrals, follow-ups, and Household 360.
- [x] Keep advanced modules on top of the aligned profiling workflow.
- [x] Preserve analyst masking and permission boundaries.
- [x] Keep the system explainable as a core profiling workflow with optional advanced operational overlays.

## Phase 6. Documentation, pilot, and rollout

Status: not complete

Still open:
- [ ] Update the project documentation to describe the aligned workflow.
- [ ] Publish the workbook import guide and field dictionary.
- [ ] Create reviewer workflow instructions.
- [ ] Create encoder workflow instructions.
- [ ] Run pilot tests covering intake, import, review, export, analytics, risk carryover, and role permissions.
- [ ] Record pilot issues and final revisions.

## Concrete remaining plan

### Priority 1. Apply the schema to a running database

Goal:
- make sure the new review/import/admin schema is active in the live or local MySQL database, not only in code

Actions:
- [ ] Start or connect the MySQL instance referenced by `DATABASE_URL`
- [ ] Run `npm run db:push`
- [ ] Verify the new `ProfileReview` table and related schema changes are present
- [ ] Smoke-test import, review, admin, and export flows against the running database

Current blocker:
- the last `db:push` attempt failed with `P1001` because MySQL at `127.0.0.1:3306` was not reachable during recheck

### Priority 2. Decide the final CSV policy

Goal:
- remove ambiguity around whether CSV is validation-only or should support full persistence

Actions:
- [ ] Choose one of these two final positions:
- [ ] Option A: keep CSV as preview/validation/export support only, with XLSX as the official commit format
- [ ] Option B: add full CSV commit parity for approved import shapes
- [ ] Reflect that choice in the import guide and user training materials

Recommended position:
- use XLSX as the official multi-sheet import format unless there is a real operational need for standalone CSV commit

### Priority 3. Finish rollout documentation

Goal:
- make the aligned workflow easy to explain, demo, and hand off

Actions:
- [ ] Write a short workflow document for `Encode -> Submit -> Review -> Approve/Return -> Analyze`
- [ ] Publish the import guide with workbook expectations and validation rules
- [ ] Publish reviewer instructions
- [ ] Publish encoder correction/resubmission instructions

### Priority 4. Run the pilot closeout

Goal:
- confirm the aligned workflow with realistic sample records and actual user roles

Actions:
- [ ] Test manual intake
- [ ] Test workbook preview and commit
- [ ] Test reviewer approve and return actions
- [ ] Test correction-draft and resubmission flow
- [ ] Test analytics filters and summaries
- [ ] Test admin role updates and audit visibility
- [ ] Record final issues and resolve only the blocking ones before rollout

## Definition of done after recheck

The system can be treated as aligned enough for implementation purposes when all of the following are true:

- [x] intake and multi-sheet XLSX import both create valid household/member/profile records
- [x] a reviewer can explicitly approve or return records
- [x] dashboards visibly cover the descriptive domains in the outline
- [x] advanced features remain intact but clearly secondary to the core profiling workflow
- [x] admin and audit visibility are available in the app
- [ ] the latest schema has been applied to the running database
- [ ] rollout documentation explains the workflow consistently
- [ ] pilot validation has been completed

## Practical conclusion

This is no longer a broad alignment-planning problem.
It is now a closeout problem.

The core implementation gaps identified in the earlier plan have largely been addressed.
The next concrete work should focus on:

1. database schema application
2. CSV policy decision
3. workflow documentation
4. pilot validation
