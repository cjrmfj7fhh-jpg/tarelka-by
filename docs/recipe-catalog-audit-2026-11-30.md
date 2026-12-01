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


## Batch review: IDs 27–40 (2026-12-01)

### IDs 27–35 — breakfast candidates
- IDs 27–35 still point to the same generic RussianFood category page rather than recipe-specific pages.
- All nine have null ingredient quantities and null servings; no detailed preparation steps or reliable recipe-specific preparation/equipment data are present.
- The existing nutrition figures are generic estimates, not calculations tied to a defined ingredient list and yield.
- Ingredient-level allergen review remains incomplete. Obvious candidates to inspect once exact products/recipes are fixed: milk in ID 28; egg and likely wheat/gluten in IDs 29, 31, 32, 34, 35; egg in ID 30; milk and tree nuts/peanuts in ID 33; fish in ID 34. These are review prompts, not verified allergen declarations.
- Decision: retain needs_review; do not invent grams, servings, cooking steps, or claim allergy suitability. Replace the category URL with individual recipe sources before recipe-level confirmation.

### IDs 36–40 — soup candidates
- ID 36, Borscht with beef: WayEat confirms the listed ingredient quantities, six servings, 52 kcal/100 g and the cooking sequence. The listed ~720 g serving is a calculation from the site's six-portion model, not a measured cooked yield. Bone-in beef means edible meat yield varies. Keep nutrition estimated and require a cooked-batch weight before a verified serving weight.
- ID 37, Chicken noodle soup: the current source is a user-submitted nutrition entry. Catalog claims nine 500 g servings, but the source does not establish that serving count/finished yield. Wheat pasta clearly introduces gluten; egg may depend on the pasta product label. Keep yield provisional.
- ID 38, Chicken meatball soup: Calorizator confirms the listed ingredient masses, six portions, 2,850 g ingredient total, 475 g calculated portion, and 37.9 kcal/100 g (about 180 kcal per portion). The catalog's rounded per-serving macros differ slightly from the source table; preserve as estimated, not verified. The source is user-submitted and cooking steps are brief.
- ID 39, Pea soup with smoked meat: current source is user-submitted. Other published/user versions vary materially in smoked meat type, pea quantity, water, vegetables and fat. Do not combine their quantities or nutrition. The catalog's four servings are a provisional split, not an independently established cooked yield.
- ID 40, Turkish lentil soup: the linked VkusVill source states **4 portions**, 1 hour total, 30 minutes active, and 47 kcal/100 g. It lists 200 g red lentils, one medium carrot, one medium onion, 2 tbsp olive oil, 2 tbsp tomato paste, 2 garlic cloves and seasonings to taste; water/broth is added but its quantity is not specified. The catalog currently says five servings, uses approximate gram conversions for vegetables/oil/paste, and adds 1,500 g water although the linked source does not specify that mass. These are unresolved discrepancies; do not treat the catalog quantities or 400 g portion as source-confirmed.
- Decision for IDs 36–40: keep recipeStatus/allergenStatus as needs_review and nutritionStatus as estimated. Do not promote any to verified. The strongest source-backed candidates in this batch are IDs 36 and 38, but both still need editorial/physical yield checks and allergen review.

### Source checks used
- ID 36: https://wayeat.ru/recipes/borsch-s-govyadinoy
- ID 38: https://calorizator.ru/recipe/52393
- ID 40: https://vkusvill.ru/media/recipes/chechevichnyy-sup.html
- ID 39 comparisons demonstrate materially different pea/smoked-meat variants; they are not interchangeable sources.
