# Test-ready recipe batch 1 — 2026-12-03

Branch: `audit-confirm-127-recipes`

This batch adds three new source-checked recipes to the runtime catalogue for controlled testing. They are **not marked medically verified** and do not replace existing draft cards.

## Added runtime records

| ID | Dish | Source | Runtime treatment |
|---:|---|---|---|
| 127 | Thick red lentil and spinach soup | U.S. Department of Veterans Affairs, Hearty Red Lentil Soup | Six servings; source-reported nutrition per serving; cooked yield in grams not published |
| 128 | Mediterranean fish, white bean and vegetable bake | Diabetes Canada, Mediterranean fish & white bean sheet pan bake | Four servings of 415 g; source-reported nutrition; fish allergen explicit |
| 129 | Two-bean vegetable stew | California Department of Public Health, One Pot Vegetarian Stew | Eight servings; source-reported nutrition per serving; cooked yield in grams not published |

## Source references

- VA red lentil soup: https://www.nutrition.va.gov/NUTRITION/docs/Recipes/MainDishes/Hearty-Red-Lentil-Soup-APR2021.pdf
- Diabetes Canada fish and white bean bake: https://staging.diabetes.ca/nutrition-fitness/recipes/mediterranean-fish-white-bean-sheet-pan-bake
- California CDPH vegetarian stew: https://calfreshhealthyliving.cdph.ca.gov/en/recipes/Pages/One-Pot-Vegetarian-Stew.aspx

## Important limitations

- Recipe steps are paraphrased; no source prose is copied.
- Source household measures remain household measures where the source does not provide gram weights. They must not be presented as exact weighed quantities.
- The VA and CDPH sources give serving volumes, not serving weights. Therefore no per-100-g nutrition is fabricated for IDs 127 and 129.
- ID 128's per-100-g nutrition is a proportional conversion of the source's 415-g serving estimate, not an independent nutrient calculation.
- The Diabetes Canada result currently resolves to a staging subdomain. Confirm the canonical public URL before Production.
- Packaged broth, canned goods and seasoning labels remain product-specific unknowns. Recipe ingredient-list review is not a guarantee against cross-contact or trace allergens.
- The current allergy gate still blocks non-verified recipe records for people with declared allergies/intolerances. This batch does not weaken that safety gate. An allergy-aware warning/adaptation workflow must be implemented and separately tested before these records can be offered to allergy profiles.

## Test acceptance checks

1. Confirm IDs 127–129 appear in the catalogue without altering IDs 1–126.
2. Confirm stove-only users can match IDs 127 and 129; oven users can match ID 128.
3. Confirm the supported method identifiers are limited to the app's existing values: frying, boiling, stewing and baking.
4. Confirm the recipe details view renders the ingredients and steps, and scales quantities by servings.
5. Confirm nutrition UI does not show fabricated per-100-g values for IDs 127 and 129.
6. Confirm allergy profiles continue to block non-verified records until the separate allergy workflow is ready.
7. Test on Telegram mobile and desktop before considering any Production release.
