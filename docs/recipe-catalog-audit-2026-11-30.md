# Recipe catalog audit — 2026-11-30

Branch: `audit-confirm-127-recipes`

## Structural scan (not culinary verification)
- Parsed catalog entries: 126.
- Every parsed record has an estimated nutrition status; values are provisional and not independently recalculated here.
- 93 entries have at least one ingredient amount set to null.
- 10 entries have no source URL.
- 68 entries have no `preparationOptions` property.
- All records are still pending review in preparation/ingredient-data status; recipe review statuses remain pending.
- Ten entries lack `allergenCandidates` (field missing, not a declaration that the dish is allergen-free).

## Verification policy
This scan is not grounds to mark recipes verified. Each recipe needs a supported ingredient list, quantities and yield, cooking steps, equipment/method compatibility, nutrition sanity check, and allergen candidate review. Ingredient/package labels and cross-contact are not certified.

## Priority remediation
1. Missing quantities and recipe yield.
2. Missing sources and explicit step-by-step instructions.
3. Missing preparation options and equipment compatibility.
4. Ingredient-level allergen candidates, including composite packaged ingredients.
5. Nutrition estimates recalculated against documented ingredient quantities and cooked yield.

## Status
No recipes were promoted to verified based solely on this scan. This file records observed gaps and a conservative audit policy.


## Update — preliminary allergen candidate fields
- Added explicit preliminary `allergenCandidates` arrays to the ten records that lacked the field.
- Candidates inferred only from obvious ingredients (e.g. fish, crustaceans, cereal gluten); empty arrays in simple dishes mean no obvious candidates in listed ingredients, not allergen-free certification.
- Added review caveat to affected notes: composite product labels and cross-contact remain to be checked.
