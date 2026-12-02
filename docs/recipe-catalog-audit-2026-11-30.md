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


## Batch review: IDs 41–55 (2026-12-01)

### IDs 41–42 and 44, 47–48 — source-backed candidates, not verified
- ID 41, homemade rassolnik: linked Calorizator recipe supports the listed ingredients and source nutrition (48.2 kcal/100 g; P 1.6/F 0.5/C 9.9). Barley is a gluten source and butter is milk-derived; broth composition depends on its label/recipe. Source notes nutrition does not account for cooking loss/evaporation. Keep estimated and require cooked-yield weighing.
- ID 42, solyanka with sausages and cooked sausage: source is a specific user-submitted version (not a generic classic solyanka). Butter makes milk a candidate allergen; processed meat products may contain additional declared allergens, so packaging labels matter. The source's ten portions are a division of ingredient mass, not a measured cooked yield.
- ID 44, mushroom and barley soup: source supports the specific version and 47.7 kcal/100 g. Barley = gluten; butter = milk. Source's 5 portions (~242 g each) are based on listed yield; keep provisional pending cooking/yield check.
- ID 47, turkey meatball soup: source version contains turkey, egg and butter; candidate allergens eggs and milk already listed. Source is user-submitted; portioning and nutrition remain provisional pending cooked yield.
- ID 48, minestrone: source version explicitly uses chicken broth and wheat vermicelli. It must not be labelled vegan/vegetarian; wheat pasta is a gluten candidate. Its title and recipe are a specific non-vegetarian variant, not a universal minestrone formula.
- These sources are recipe-specific but do not amount to independent kitchen validation. No status promoted to verified.

### IDs 43, 45–46, 49–55 — missing source/quantities and allergy candidates
- IDs 43, 45, 46, 49, 50, 51, 52, 53, 54 and 55 still use the same generic RussianFood category URL; ingredient quantities and serving yields are null. Their current nutrition values are generic estimates and cannot be tied to a confirmed recipe.
- Obvious ingredient-level allergen candidates were missing from several records. Added preliminary candidates to the catalog (not safety certifications): ID 43 milk (cream); ID 45 fish (cod); ID 46 milk (kefir) and eggs; ID 49 milk; ID 50 milk (cream); ID 53 gluten cereals (wheat flour) and eggs; ID 55 gluten cereals (vermicelli). Existing candidate fields for IDs 41, 42, 44, 47 and 48 were retained.
- ID 51 (beef, cabbage, potato, carrot), ID 52 (chicken, rice, vegetables), and ID 54 (lentils, carrot, onion) have no obvious priority-14 allergen from the abbreviated ingredient lists, but the final recipe/product labels still need review. Empty candidates must never be interpreted as allergy-safe.
- IDs 43–55 remain needs_review; no ingredient quantities, yields or steps were invented.

### Source cross-check
- Calorizator's soup index independently lists the matching source nutrition for homemade rassolnik and mushroom-barley soup; it is an index-level corroboration, not a substitute for the recipe pages: https://calorizator.ru/recipes/category/soups?page=2 and https://calorizator.ru/recipes/category/soups.
- The indexed recipe listings also show wide variation between named soup variants; do not average nutrition across recipes with different ingredients.


## Batch review: IDs 56–70 (2026-12-01)

- All 15 entries still link to the same generic RussianFood category page, not an individual recipe. Every ingredient amount and serving yield is null; detailed cooking steps, time, equipment and method candidates are absent. Nutrition fields are generic estimates and cannot be recalculated against a fixed recipe.
- **ID 56 — Драники классические:** potato, egg, wheat flour and sour cream. Preliminary candidates added: eggs, gluten cereals, milk.
- **ID 57 — Картофельная бабка:** potato, pork, onion and egg. Preliminary egg candidate added.
- **ID 58 — Колдуны с мясом:** potato, beef mince, onion and egg. Preliminary egg candidate added.
- **ID 59 — Куриные котлеты с пюре:** chicken mince, potato, milk and butter. Preliminary milk candidate added.
- **ID 60 — Тефтели в томатном соусе:** beef mince, rice, tomatoes and onion; no obvious priority-14 allergen in the abbreviated ingredient list. Exact recipe and packaged ingredients still need review.
- **ID 61 — Паста с курицей и сливками:** pasta, chicken, cream and cheese. Preliminary gluten-cereal and milk candidates added.
- **ID 62 — Паста болоньезе:** pasta, beef mince, tomatoes and onion. Preliminary gluten-cereal candidate added.
- **ID 63 — Паста с грибами:** pasta, mushrooms, cream and cheese. Preliminary gluten-cereal and milk candidates added.
- **ID 64 — Рыбные котлеты с рисом:** cod, egg, wheat flour and rice. Preliminary fish, egg and gluten-cereal candidates added.
- **ID 65 — Минтай, запечённый с овощами:** pollock, carrot, onion and bell pepper. Preliminary fish candidate added.
- **IDs 66–70** (chicken with potatoes; turkey with vegetables; beef stew; pork with buckwheat; chicken pilaf): no obvious priority-14 allergen in the abbreviated ingredient lists. This is not an allergy clearance; exact sauces, seasonings and product labels remain unknown.
- The added allergenCandidates are conservative ingredient-based prompts only. They are not verified declarations, and neither product-label allergens nor cross-contact have been checked. All 15 entries remain needs_review; no ingredient amounts, yields or steps were invented and no recipe was promoted to verified.

### Decision
The next useful step for these entries is to replace generic category links with recipe-specific sources and define one exact recipe variant per dish before entering quantities or recalculating nutrition. Reusing typical values or copying proportions from unrelated versions would create false precision.


## Batch review: IDs 71–85 (2026-12-01)

- All 15 entries point to the same generic RussianFood category URL. Ingredient quantities and servings are null, and there are no detailed recipe steps, preparation times or equipment/method candidates. Nutrition values remain generic estimates, not calculations from a fixed recipe.
- **ID 71 — Рис с овощами и яйцом:** egg candidate added.
- **ID 72 — Фаршированные перцы с мясом:** no obvious priority-14 allergen in the abbreviated list; exact recipe, sauces and product labels remain unknown.
- **ID 73 — Голубцы с мясом:** sour cream implies milk; preliminary milk candidate added.
- **ID 74 — Кабачки, фаршированные курицей:** cheese implies milk; preliminary milk candidate added.
- **ID 75 — Запеканка картофельная с фаршем:** cheese implies milk; preliminary milk candidate added.
- **ID 76 — Овощное рагу с фасолью:** no obvious priority-14 allergen in the abbreviated list. Vegan tag cannot be treated as confirmed until recipe and cooking fat are sourced.
- **ID 77 — Гречка с куриной печенью:** no obvious priority-14 allergen in the abbreviated list.
- **ID 78 — Куриные бёдра с рисом:** no obvious priority-14 allergen in the abbreviated list.
- **ID 79 — Лосось с рисом и брокколи:** fish candidate added.
- **ID 80 — Форель с картофелем в духовке:** fish candidate added.
- **ID 81 — Креветки с овощами и лапшой:** existing preliminary candidates retained: crustaceans, eggs, soy, gluten cereals. Egg noodles and soy sauce vary by brand; verify labels.
- **ID 82 — Фрикасе из курицы:** cream implies milk; preliminary milk candidate added.
- **ID 83 — Курица терияки с рисом:** existing preliminary soy and gluten-cereal candidates retained due to soy sauce; actual wheat content depends on label.
- **ID 84 — Котлеты из индейки с булгуром:** bulgur (wheat) and egg candidates added.
- **ID 85 — Перловка с овощами:** barley/gluten-cereal candidate added.
- All added candidates are preliminary prompts based on the short ingredient lists, not verified allergen declarations or safety determinations. Product-label allergens and cross-contact have not been checked. All 15 recipes remain needs_review; no quantities, yields or steps were invented and no recipe was promoted to verified.

### Decision
For this batch, the catalogue needs source repair before quantitative verification. A generic category page cannot substantiate exact ingredients, cooking method, serving count or nutrition. Keep estimated nutrition visibly provisional and do not use these records as medically cleared recipes.


## Batch audit: IDs 86–100 (2026-12-01)

**Overall finding:** all 15 records remain `needs_review`. Each points to the same generic RussianFood salad-category URL, not an individual recipe. All ingredient quantities and servings are null; time, detailed steps, equipment and method candidates are absent. Nutrition values are generic estimates rather than calculations from a defined recipe and measured yield. No record is promoted to verified.

- **86 Салат с курицей и овощами:** chicken, tomato, cucumber and salad leaves. No priority-14 allergen is explicit in this abbreviated ingredient list; dressing and packaged-product details remain unknown.
- **87 Салат с тунцом и яйцом:** preliminary candidates `fish`, `eggs` added from explicit tuna and eggs. Tuna product form and label still need checking.
- **88 Винегрет:** no priority-14 allergen explicit in listed ingredients. Oil, peas and pickled products need exact-product/label review.
- **89 Салат из капусты и моркови:** no priority-14 allergen explicit in listed ingredients; dressing and seasoning unspecified.
- **90 Салат с фасолью и овощами:** no priority-14 allergen explicit in listed ingredients; canned bean ingredients and dressing require label review.
- **91 Салат с авокадо и огурцом:** no priority-14 allergen explicit in listed ingredients; dressing unspecified.
- **92 Салат с курицей и ананасом:** preliminary candidates `milk`, `eggs` added because cheese and eggs are listed. Cheese type, dressing and labels are not specified.
- **93 Салат из свёклы с орехами:** preliminary candidate `tree_nuts` added for explicit walnuts. Do not infer nut-free status for dressing or cross-contact.
- **94 Салат с креветками и авокадо:** preliminary candidate `crustaceans` added for explicit shrimp.
- **95 Салат из помидоров с фетой:** preliminary candidate `milk` added for feta.
- **96 Яблоко с творогом и корицей:** preliminary candidate `milk` added for cottage cheese.
- **97 Бананово-овсяные маффины:** preliminary candidates `eggs`, `milk`, `gluten_cereals` added for eggs, milk and oats. Oats are not automatically equivalent to wheat; gluten/cross-contact status must be checked against the actual oat product and applicable labeling.
- **98 Йогурт с ягодами и орехами:** preliminary candidates `milk`, `tree_nuts` added for yogurt and walnuts.
- **99 Хумус с овощными палочками:** preliminary candidate `sesame` added because tahini is sesame paste in the usual product definition; verify the actual tahini label.
- **100 Творожный десерт с бананом:** preliminary candidate `milk` added for cottage cheese and yogurt.

Candidate fields are prompts for subsequent source- and label-level review only. They are not medical declarations, allergen-free guarantees, or evidence that cross-contact has been assessed. The catalog still lacks a traceable individual recipe, confirmed gram quantities, measured cooked yield and complete preparation instructions for this batch.


## Batch audit: IDs 101–126 and catalog tail (2026-12-01)

### IDs 101–115
These records contain more specific recipe sources and measured ingredient quantities than the earlier generic category-link batch, but all remain `recipeStatus: needs_review`. A source recipe and calculated nutrition do not replace editorial cooking, cooked-yield measurement, and product-label review.

- **101 Греческий салат с фетаксой:** ingredient amounts and two servings are recorded; milk candidate already present. Check the actual Fetaxa product composition and final yield.
- **102 Соте из креветок с рисом и овощами:** specific Calorizator user recipe; crustaceans candidate present. Ingredient list is specific, but product labels/cross-contact and editorial cooking remain outstanding.
- **103 Сырники из нежирного творога:** separate recipe variant; milk, eggs and wheat/gluten candidates present. Keep separate from the higher-fat cottage-cheese version; cooked yield and nutrition need validation.
- **104 Тыквенный суп-пюре с курицей и картофелем:** milk candidate present; blender is required. The stated 1300 g is the sum of input ingredients, not measured cooked output.
- **105 Овсяноблин с бананом без блендера:** source contains an apparent unit typo for milk (“120 шт.”); the catalog's 120 ml interpretation is not confirmed. Eggs and milk candidates present; do not treat the quantity as verified until resolved.
- **106 Чечевичный суп с томатами:** lemon juice and parsley quantities remain “to taste”; source reports batch yield 1617 g. Candidate needs cooking/yield verification.
- **107 Сытный куриный суп с вермишелью:** source specifies already-boiled chicken and wheat vermicelli; gluten candidate present. Six 500 g servings are an estimate because source yield is absent; noodle egg content depends on label.
- **108 Суп с куриными фрикадельками и овощами:** source lists six 475 g portions, but salt and pepper remain “to taste”; editorial cooking and yield verification outstanding.
- **109 Гороховый суп с картофелем и морковью:** milk candidate present from butter. Eight portions are a calculated split of input mass, not measured cooked yield.
- **110 Плов с куриным бедром:** four-serving scaled recipe; no obvious priority-14 allergen in the listed ingredients. Source nutrition and cooked yield need validation.
- **111 Морской окунь с запечённым картофелем и лимонным маринадом:** fish, egg, celery, gluten-cereal and milk candidates are already recorded based on fish, mayonnaise and the cited seasoning product. Recheck current packaging and exact mayonnaise brand.
- **112 Плов с куриным филе (лёгкий вариант):** separate lower-fat version; no obvious priority-14 allergen in listed ingredients. Keep distinct from ID 110.
- **113 Щи из свежей капусты с куриной грудкой:** source's ten 297 g portions align with input mass, but its nutrition calculation excludes cooking losses; cooked-yield validation remains necessary.
- **114 Индейка тушёная с томатами и овощами:** spice blend composition is not specified sufficiently to clear all label risks; source is user-submitted and recipe remains provisional.
- **115 Индейка с баклажаном и сладким перцем:** specific source and measured ingredient list; no obvious priority-14 allergen in listed ingredients. Product labels and cross-contact remain unreviewed.

### IDs 116 and 119–126
- **116 Мясная солянка с говядиной, ветчиной и копчёной колбасой:** milk candidate present from sour cream. Sausage, ham, broth and seasoning labels need checking; estimated 450 g portion is not a measured yield.
- **117–118:** no records with these IDs exist in the current 126-entry catalog. Confirm whether these IDs were intentionally retired or whether entries were accidentally omitted before treating the sequence as complete.
- **119 Свинина с тушёной капустой:** editorial draft, no source URL; salt quantity “to taste”; tomato paste and any compound seasoning labels need review.
- **120 Карри из нута с томатами и рисом:** editorial draft, no source URL; water for rice and salt are unspecified. Coconut milk is not equivalent to dairy milk for allergen classification; verify the actual product label rather than automatically adding a milk candidate.
- **121 Говядина с рисом и сладким перцем:** editorial draft, no source URL; salt and pepper are unspecified. No priority-14 allergen is explicit in the listed ingredients.
- **122 Запечённая треска с картофелем и лимоном:** fish candidate already present. Editorial draft; source URL and measured cooked yield are missing.
- **123 Паста с томатами и грибами:** gluten-cereal candidate already present for pasta. Editorial draft; verify the exact pasta label and source.
- **124 Котлеты из чечевицы с овощным гарниром:** current candidate list includes `gluten_cereals`, but the listed binder is oats, not wheat, rye or barley. Oats alone should not be treated as proof of a gluten-cereal ingredient; check the oat package for gluten/cross-contact and correct the candidate field accordingly. Editorial draft, no source URL.
- **125 Креветки с овощами и лапшой:** crustaceans and gluten-cereal candidates already present. Verify noodle composition and labels; editorial draft, no source URL.
- **126 Запечённые баклажаны с томатами и фасолью:** editorial draft, no source URL. No priority-14 allergen is explicit in the listed ingredients; confirm any packaged beans/seasonings.

### Catalog count correction
The current `allDishes` array contains **126 records**, with IDs 117 and 118 absent. The working audit scope must therefore be treated as 126 existing records, not 127, until those missing IDs are recovered or their retirement is confirmed. No new record has been invented to fill the gap.


## Cross-catalog status consistency correction (2026-12-01)

A status scan across all 126 records found three unsupported `allergenStatus: verified` values: IDs **4**, **102** and **115**. Their source pages support the published ingredient lists, but the project has not completed exact packaged-product label review, precautionary “may contain” checks, cross-contact review, or editorial kitchen verification. Their `allergenStatus` values have therefore been returned to `needs_review`, and the review notes now state the evidence limitation. This does not invalidate the explicit fish/crustacean ingredient flags; it corrects the overclaim that the overall allergen assessment is verified.

The cross-catalog scan found no `recipeStatus: verified` or `ingredientDataStatus: verified` records. After this correction, no recipe or allergen status is marked verified in the current catalog.


## Allergy adaptation gate correction (2026-12-01)

Code review found that a recipe with an explicit allergen ingredient and an editor-defined removal rule could be returned as an adapted menu item even while its overall `allergenStatus` was `needs_review`. The adaptation warning correctly said it was not a safety confirmation, but the planner still treated the adapted dish as selectable. This was too permissive for a severe-allergy workflow.

Updated `getDishAllergenAssessment` so an explicit-ingredient substitution is blocked with reason `unverified_allergen_adaptation` unless the recipe's allergen status has been reviewed. This keeps a recipe with unresolved sauces, compound ingredients, packaging or cross-contact unknowns out of the recommended menu even if one obvious ingredient was removed. The original recipe remains unchanged.

**Important consequence:** the current catalog has no verified allergen statuses, so allergy-based automatic substitutions will currently be blocked. This is intentionally conservative and exposes the next required work: complete evidence-backed allergen review and build a separate “needs manual review” presentation rather than silently treating uncertain recipes as suitable.

### Regression scenarios to run in the app
1. Milk allergy + recipe containing milk, with an existing milk-removal rule but `allergenStatus: needs_review`: must not enter the recommended menu; reason `unverified_allergen_adaptation`.
2. Milk allergy + reviewed recipe containing milk + explicit approved removal rule: may produce an adapted candidate, with the existing prominent warning and full product-label/cross-contact check.
3. Milk allergy + recipe containing milk and no rule: blocked.
4. Nut allergy + nut candidate tag but no explicit nut ingredient: blocked as `unverified_composition`, not silently accepted.
5. Milk allergy + disliked chicken: chicken must remain excluded independently of allergen processing.
6. Two adults, one milk-allergic and one not: do not remove dairy from the non-allergic adult's separate portion; shared base must satisfy both or split into explicit individual components.
7. Allergy + intolerance: both restriction sets must be enforced independently; substitutions must not reintroduce either restriction.
8. No compatible reviewed recipe: show a clear “no reviewed recipe available” state and do not fabricate a safe meal.

No automated test runner or package manifest is present at the checked paths; these are documented manual regression scenarios, not claimed as executed tests.

## Empty meal-slot diagnostics (2026-12-02)

A review of the planner flow confirmed that personal selection correctly applies the kitchen filter, dietary type, dislikes, and the conservative allergy/intolerance assessment. The current catalog has no recipes with verified recipe/ingredient/allergen status, so a person with an allergy or intolerance can legitimately have no selectable recipe. This must not be “fixed” by allowing unreviewed recipes through.

Added a user-facing diagnostic below an empty breakfast/dinner slot. It distinguishes:
- no catalog candidates for that meal type;
- no candidates compatible with the selected equipment/cooking methods;
- no candidates matching the person's dietary pattern;
- candidates excluded because recipe composition or allergen/label review is incomplete;
- candidates excluded by disliked ingredients;
- other cases where the variety planner cannot select a candidate.

The message is explanatory only; it does not change eligibility, promote any recipe status, or present an unreviewed recipe as safe. The diagnostic is shown for breakfast, dinner, home-lunch second courses and individual packed lunches. Shared lunch/soup fallback still needs a separate review because it has different family-composition and batch-cooking paths.

### Regression checks to perform in the app
1. Adult with a nut allergy and no other constraints: empty slots should explain that candidates are withheld pending composition/allergen review, not claim that no nut-free food exists.
2. Adult with milk allergy plus disliked chicken: diagnostics must not make chicken selectable or imply the dislike was overridden.
3. Adult with no allergy but a vegetarian diet: a no-result slot should explain dietary/kitchen incompatibility rather than allergen review.
4. No matching equipment/method: the message should identify kitchen compatibility as the limiting factor.
5. No restrictions and no suitable recipe: show the generic no-candidate/variety explanation.

No browser/app execution or automated test runner is available in this repository snapshot; these are manual regression scenarios, not claimed as passed.

## Variety-picker fallback correction (2026-12-02)

The weekly variety picker contained a mismatch between its comment and behavior: the comment said that a dish could repeat sooner than the preferred three-day gap when no spaced candidate remained, but the code returned `null`. This could create an empty meal slot despite the existence of a compatible candidate.

Changed the fallback to reuse the pool of dishes not already assigned to the same eater(s) on that day when the three-day-gap pool is empty. This preserves the no-same-day-duplicate rule while treating the three-day gap as a preference rather than a hard exclusion. No allergy, intolerance, diet, dislike, or kitchen eligibility checks were changed.

Manual regression scenarios:
1. One compatible dish for the whole week: it may repeat on different days rather than leave later slots empty.
2. Two compatible dishes: prefer spacing by at least three days, but use an earlier repeat only when necessary.
3. Same dish already assigned to that person earlier in the same day: do not assign it again to another meal slot.
4. Person with allergies: only dishes already admitted by the existing conservative compatibility checks can enter the picker.

No automated tests or in-app execution were available; scenarios are not claimed as passed.

## Shared-meal family-composition integration (2026-12-02)

Code review found that the explicit family-composition mechanism (shared base plus person-specific add-ons) was wired into home-lunch selection, but shared breakfast and dinner still filtered only the parent recipe as one identical dish for every person. As a result, a valid explicit composition could not be selected for those shared meals when the household had different diets or ingredient preferences.

Updated shared breakfast/dinner candidate filtering to:
- use `buildFamilyComposition(dish, mealPeople)` for recipes that explicitly define a family composition;
- continue requiring every participant to pass allergy/intolerance and dislike checks for ordinary shared recipes;
- render and add the shared base and assigned add-ons as separate menu/shopping components;
- retain individual-meal fallback if composition validation unexpectedly fails.

This does not relax allergy checks, promote any recipe status, infer ingredients, or allow an unreviewed component. The base must pass for every participant; each add-on must pass for its assigned person. Ordinary recipes retain the previous all-eaters compatibility requirement.

### Manual regression scenarios
1. Two adults with different diet types and a recipe with an explicit compatible base plus a diet-specific add-on: shared breakfast/dinner can show the common base and the correct add-on for the intended person(s).
2. One participant has an allergy to an ingredient in the base: the composition is rejected for the shared group; it must not be rescued by an add-on.
3. One participant dislikes an ingredient in another person's add-on: that ingredient does not block the other person's separately assigned add-on, provided the base is compatible and the disliked ingredient is not shared.
4. An assigned add-on has an unresolved allergen status or incompatible ingredient: the composition is rejected; no automatic safety bypass occurs.
5. A recipe without `familyComposition` still requires the entire shared group to pass its ordinary allergy/intolerance and dislike checks.
6. If no shared composition is valid, the existing personal fallback remains available.

No browser execution or automated test runner has been run; these are regression scenarios for the next app test, not claimed as passed.

## Follow-up: shared composition coverage and lunch diagnostics (2026-12-02)

A fresh catalog scan found no current `familyComposition` definitions in the 126 `allDishes` records. The shared breakfast/dinner integration above therefore prepares the planner to handle explicitly authored compositions, but it does not create any compositions or change current menu output until a recipe has a reviewed, explicit base and add-ons. No composition data has been fabricated.

A second review found two gaps in the empty-slot diagnostics added earlier: the individual home-lunch fallback passed the eater's name as part of the course label rather than as the person label, and the packed-lunch empty state did not render the diagnostic. Corrected both call sites so those empty lunch slots can show the same explanation of allergy/intolerance review, dislikes, diet or kitchen compatibility as other personal meal slots. This is explanatory only and does not change recipe eligibility.

Manual regression scenarios:
1. An adult with a milk allergy and no reviewed lunch candidate receives the review-status explanation under an empty home-lunch second-course slot.
2. An adult with a disliked ingredient and no alternative receives the dislike explanation in the same slot.
3. An adult with an empty packed-lunch slot sees the diagnostic rather than only a generic no-recipe message.
4. A household without any `familyComposition` records continues using ordinary shared or personal meal selection; no inferred composition appears.

No browser execution or automated test runner has been run; scenarios remain to be tested in the Telegram app.

## Follow-up: serving counts for family-composition cards (2026-12-02)

A review of the rendering path found that explicit family-composition components carried `plannedServings` into shopping calculations, but the menu-card nutrition formatter did not consistently use that count. In particular, add-ons assigned to multiple people could display nutrition as a single serving, and lunch components labelled as an add-on did not use their planned serving count.

Updated the lunch and general meal-card renderers to prefer a positive `dish.plannedServings` value when formatting nutrition totals, retaining the previous fallback for ordinary dishes. This aligns the displayed component total with the component's actual planned eater count; it does not change recipe nutrition per serving, portion scaling, eligibility, or shopping quantities.

Manual regression scenarios:
1. Shared base assigned to two adults displays nutrition for two planned servings.
2. One add-on assigned to one adult displays one serving.
3. The same add-on assigned to two adults displays two servings.
4. Lunch shared base and add-ons use their own planned serving counts, including when cooking a batch.
5. Ordinary shared and personal dishes without a component serving count retain their previous display behaviour.

No browser execution or automated tests have been run; these scenarios remain to be checked in the app.

## Follow-up: mixed metric units in shopping aggregation (2026-12-02)

The shopping-list aggregator previously treated grams and kilograms as different unit keys, and likewise millilitres and litres. Although it multiplied kilogram/litre values into base units, the differing keys caused the same ingredient to be marked as incomplete when recipes used different metric scales.

Updated unit normalization so mass quantities aggregate in grams and volume quantities aggregate in millilitres. Kilogram and litre inputs are converted by a factor of 1000; display units are consistently g/ml. Piece counts remain a separate dimension. Produce conversion to estimated whole-piece counts continues to use the existing average edible-weight table.

Manual regression scenarios:
1. The same ingredient listed as 250 g and 0.5 kg aggregates to 750 g.
2. The same liquid listed as 200 ml and 0.5 l aggregates to 700 ml.
3. Piece quantities remain separate from mass/volume quantities.
4. Incompatible dimensions (for example, grams and millilitres for the same canonical product) remain flagged for clarification rather than silently converted.
5. Produce mass quantities still convert to approximate whole-piece counts using the existing table.

The current shopping-list implementation has no integrated home-inventory/pantry model yet. Purchase checkboxes only mark items in the rendered list; they do not deduct household stock or persist a purchased/consumed state. No stock subtraction has been added in this change. No automated/browser tests have been run.
