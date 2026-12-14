# Breakfast source review — 2026-12-14

Branch: `audit-confirm-127-recipes`
Scope: targeted source review of the breakfast records previously identified as having preparation metadata or a source candidate. This is an editorial audit, not a recipe verification or kitchen test.

## Findings

### ID 10 — «Сырники со сметаной»
- The current Norma Fitness URL is not a usable recipe source (the page redirects to the site's app).
- Food.ru has an accessible classic syrniki recipe with a complete ingredient list and method, but it is not the same composition: it does not establish the current one-portion recipe with sour cream and the current quantities.
- Decision: do not replace the source or copy its ingredient data into this card. Keep `needs_review`.

### ID 14 — «Творог с фруктами»
- The linked Health-Diet URL is a user profile page, not a stable recipe page proving the card's exact ingredient quantities and yield.
- Decision: not source-confirmed. Keep `needs_review`; do not treat the user profile as recipe evidence.

### ID 15 — «Смузи-боул»
- The linked user-created Health-Diet entry does list banana 50 g, cashew 30 g, oat bran 40 g, sweetened coconut 10 g and milk 150 g, with a blender/no-cook instruction.
- It does not establish a reliable serving count or prepared yield, and it is user-generated content. Cashew is an explicit tree-nut ingredient; oat-bran product labelling still needs checking.
- Decision: useful as a composition lead only. Do not promote the recipe or allergen status.

### ID 17 — «Пшённая каша с тыквой»
- The GBU «Мой социальный помощник» source lists milk 500 ml, pumpkin 400 g, millet 150 g, sugar 2 tsp, butter 30 g, salt, and water for stewing; honey, walnuts and dried fruit are optional toppings.
- The current catalogue placeholder is vegan and has no measured ingredient quantities. The source recipe is therefore a different variant and introduces milk/butter; optional walnut topping must remain explicitly optional and separately assessed.
- The source gives no serving count or measured finished yield in the visible recipe.
- Decision: do not transplant the source into the existing vegan card. A separate dairy-based variant may be considered later, after yield and portioning are established.

### ID 19 — «Рисовая каша на молоке»
- This is the already source-checked/verified breakfast record in this group. The source gives a concrete one-portion composition and method.
- Decision: no change.

### ID 23 — «Тосты с авокадо и яйцом»
- Gastronom's linked recipe is an exact named variant: one slice of wholegrain bread, half an avocado, 1 tsp lemon juice and 2 boiled quail eggs; one serving, 5–7 minutes. It also permits toasting the bread in a toaster, dry pan or oven and mashing avocado with a fork.
- The current card is a generic placeholder with unspecified bread, avocado and eggs. The source supports a precise quail-egg variant, not a generic chicken-egg recipe.
- Decision: safe candidate for a deliberate card rewrite to this exact variant, but keep product-label/cross-contact review separate. Do not silently mix chicken and quail egg variants.

### ID 30 — «Шакшука»
- The linked NGS page is a contemporary step-by-step shakshuka article. Search extraction confirms a 3-egg ingredient line, but the full ingredient quantities could not be independently read from the page in this review.
- Decision: insufficient evidence to populate the card. Keep `needs_review`.

### ID 103 — «Сырники из нежирного творога»
- The current Calorizator recipe is user-created and reports a distinct version (cottage cheese 1.8%, egg, flour, sugar and olive oil). Its nutrition calculation is based on listed ingredient weights and does not establish cooked yield/portion mass.
- Food.ru offers more editorially structured syrniki recipes, but their quantities and formulas differ materially from this card. They are not interchangeable sources.
- Decision: retain as an unverified variant; do not substitute another syrniki formula.

### ID 105 — «Овсяноблин с бананом без блендера»
- The linked Rospotrebnadzor Healthy Eating project page gives 8 tbsp oats, milk shown literally as «120 шт.», 2 bananas, 2 tsp vegetable oil, 2 g salt and 2 eggs; it states 4 portions, 500 g total weight, 15 minutes and 155 kcal/100 g.
- The catalogue currently interprets the ambiguous milk amount as 120 ml. That interpretation is not supported by the source and must not be treated as confirmed.
- Decision: this is a data-quality defect to correct in the next code edit: preserve the milk ingredient but remove the unsupported 120 ml quantity (or represent the source unit as unresolved), keep the recipe unverified, and ensure the shopping calculation does not scale an unknown amount. The published 155 kcal/100 g may be retained only as a source-reported estimate; the source does not provide full macros.

## Overall decision

No recipe in this review was promoted to `verified`. The main safe next edits are:
1. Correct ID 105's unsupported milk-unit interpretation.
2. Rewrite ID 23 only as the exact quail-egg Gastronom variant, with explicit one-serving quantities and egg allergen candidate.
3. Keep the remaining mismatched, user-generated, inaccessible or incomplete sources at review status.

The repeat-breakfast problem is not considered fixed. Even source-checked recipes that still require product-label review may remain excluded from the shared family pool. No claim of manual Telegram/iPhone testing is made.
