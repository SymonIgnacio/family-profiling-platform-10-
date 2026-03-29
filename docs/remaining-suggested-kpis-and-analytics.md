# Remaining Suggested KPIs and Analytics

This file tracks the items from the reference checklist that remain **not applied** after the current descriptive analytics alignment pass.

## 1. Average household size

- Source suggestion: `Average household size.`
- Current status: `Not applied`
- Why it remains out of scope now:
  - The current phase focused on completing the partially applied percentage-based KPIs and descriptive charts already represented in the schema.
  - Average household size is straightforward to compute, but it was intentionally left for a later pass so the analytics page stays aligned to the agreed implementation scope.
- Later work needed:
  - Add a descriptive KPI card using `total members / total households`.
  - Decide whether it belongs on `/analytics`, the home dashboard, or both.

## 2. Percent with smartphone, tablet, or computer access

- Source suggestion: `Percent with smartphone, tablet, or computer access.`
- Current status: `Not applied`
- Why it remains out of scope now:
  - Device-access fields exist in the household profile schema, but they were not included in the approved “fix the partially applied items” scope.
  - The current phase prioritized service access, health, environment, education, and livelihood metrics already visible in the suggested KPI list.
- Later work needed:
  - Define coverage formulas for:
    - smartphone access
    - tablet access
    - desktop / computer access
  - Decide whether each is shown as a separate KPI, a grouped device-access chart, or both.
  - Add a descriptive analytics section backed by `vulnerability.homeDevices`.

## 3. Demographic analysis

- Source suggestion:
  - `Demographic analysis: age groups, sex distribution, civil status, education, occupation, and income brackets.`
- Current status: `Not applied`
- Why it remains out of scope now:
  - This requires a member-level descriptive analytics layer rather than the current household-level KPI focus.
  - The current analytics upgrade stayed focused on the partially applied household, service, health, environment, and livelihood suggestions.
- Later work needed:
  - Build a member-level aggregation helper using `household.profile.members`.
  - Add descriptive charts for:
    - age groups
    - sex distribution
    - civil status
    - educational attainment
    - occupation
    - income brackets
  - Decide how analyst-role masking should behave for member-level demographic breakdowns.
