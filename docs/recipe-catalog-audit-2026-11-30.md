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


## Targeted source cross-check — initial batch (IDs 5, 12, 16, 17)
- **ID 5 — Тофу с рисом и кукурузой:** serving yield is null and spices are unquantified. Comparable tofu/rice/corn recipes use materially different ratios and preparations; they cannot be transplanted as confirmation. Keep pending; establish a coherent source-specific recipe and yield.
- **ID 12 — Фалафель с хумусом:** serving yield is null; listed dried chickpeas (900 g) and onions (800 g) imply a large batch, but recipe structure and quantities need source-level reconciliation before normalization. Do not guess yield.
- **ID 16 — Сырники с ягодами:** serving yield is null and several ingredients (cottage cheese, egg, flour, berries) have null quantities. External recipes confirm the dish concept but not these exact proportions. Keep pending.
- **ID 17 — Пшённая каша с тыквой:** serving yield and ingredient amounts are null. Comparable recipes support the dish concept, not the exact catalog entry. Keep pending.
- No records in this batch were promoted to verified; findings are triage notes, not final recipe verification.
- Search evidence considered: tofu-rice-corn preparations, syrniki recipe, pumpkin millet porridge recipes. Comparable recipes were not used to overwrite catalog entries.


## Structural/source issue cluster — IDs 18–26
- IDs **18–26** (buckwheat with mushrooms, rice milk porridge, oat-banana pancake, cottage-cheese/apple pancakes, avocado toast, cottage-cheese casserole, baked apples, barley porridge) share the same broad RussianFood category URL rather than recipe-specific source pages.
- Their ingredient quantities and serving yields are null across the inspected records. Most also have empty equipment/method candidate arrays, limiting menu-generator compatibility.
- These are not recipe confirmations: each record requires a distinct source, quantities, yield, and method/equipment review. No quantities or yields have been invented.
