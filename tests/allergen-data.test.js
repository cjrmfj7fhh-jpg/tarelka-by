const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

function extractInitializer(source, name, openChar, closeChar) {
  const marker = `const ${name} =`;
  const markerIndex = source.indexOf(marker);
  if (markerIndex < 0) throw new Error(`Missing initializer: ${name}`);
  const start = source.indexOf(openChar, markerIndex + marker.length);
  if (start < 0) throw new Error(`Missing initializer value: ${name}`);

  let depth = 0;
  let quote = null;
  let escaped = false;
  let lineComment = false;
  let blockComment = false;

  for (let i = start; i < source.length; i++) {
    const char = source[i];
    const next = source[i + 1];

    if (lineComment) {
      if (char === '\n') lineComment = false;
      continue;
    }
    if (blockComment) {
      if (char === '*' && next === '/') { blockComment = false; i++; }
      continue;
    }
    if (quote) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === '/' && next === '/') { lineComment = true; i++; continue; }
    if (char === '/' && next === '*') { blockComment = true; i++; continue; }
    if (char === "'" || char === '"' || char === '`') { quote = char; continue; }
    if (char === openChar) depth++;
    else if (char === closeChar && --depth === 0) return source.slice(start, i + 1);
  }
  throw new Error(`Unclosed initializer: ${name}`);
}

function readInitializer(name, openChar, closeChar) {
  return new Function(`return ${extractInitializer(html, name, openChar, closeChar)};`)();
}

const dishes = readInitializer('allDishes', '[', ']');
const allergenDictionary = readInitializer('allergyBlockedIngredients', '{', '}');
const productCatalog = readInitializer('ingredientProductCatalog', '{', '}');
const productLinks = readInitializer('recipeProductComponentLinks', '{', '}');

test('all dish allergen tags use supported allergy identifiers', () => {
  const unsupported = [...new Set(dishes.flatMap(dish => [
    ...(dish.allergens || []),
    ...(dish.allergenCandidates || [])
  ]))].filter(key => !Object.prototype.hasOwnProperty.call(allergenDictionary, key));
  assert.deepEqual(unsupported, []);
});

test('every linked product component points to an existing ingredient and product record', () => {
  const errors = [];
  for (const [dishId, components] of Object.entries(productLinks)) {
    const dish = dishes.find(item => String(item.id) === String(dishId));
    const ingredientNames = (dish?.ingredients || []).map(item =>
      Array.isArray(item) ? item[0] : item && typeof item === 'object'
        ? item.name || item.ingredient
        : item
    );
    for (const [ingredientName, productId] of Object.entries(components)) {
      if (!dish || !ingredientNames.includes(ingredientName) || !productCatalog[productId]) {
        errors.push({ dishId, ingredientName, productId });
      }
    }
  }
  assert.deepEqual(errors, []);
});


test('source-checked cheese omelet remains usable for a nut allergy with label review', () => {
  const omelet = dishes.find(dish => dish.id === 2);
  assert.ok(omelet, 'cheese omelet record exists');
  assert.equal(omelet.recipeStatus, 'source_checked_test');
  assert.equal(omelet.ingredientDataStatus, 'source_quantities_with_volume_measures');
  assert.equal(omelet.allergenStatus, 'ingredient_list_checked_label_check_required');
  assert.equal(omelet.servings, 1);
  assert.equal(omelet.source, 'https://www.maggi.ru/recipes/prostoy-omlet-s-syrom');

  const result = require('../allergen-engine.js').assessDish({
    dish: omelet,
    person: { allergies: ['tree_nuts'], intolerances: [] },
    allergyBlockedIngredients: allergenDictionary,
    intoleranceBlockedIngredients: {},
    ingredientMatchesPreference: (ingredient, blocked) =>
      String(ingredient || '').toLocaleLowerCase('ru') === String(blocked || '').toLocaleLowerCase('ru'),
    adaptationRules: {},
    getLinkedProductRestrictionConflict: () => null
  });

  assert.equal(result.status, 'review_required');
  assert.ok(result.reviewReasons.some(reason =>
    reason.reason === 'product_labels_or_cross_contact_require_review'
  ));
});


test('source-checked berry oatmeal remains available for a nut allergy with label review', () => {
  const oatmeal = dishes.find(dish => dish.id === 1);
  assert.ok(oatmeal, 'berry oatmeal record exists');
  assert.equal(oatmeal.recipeStatus, 'source_checked_test');
  assert.equal(oatmeal.ingredientDataStatus, 'source_quantities_with_volume_measures');
  assert.equal(oatmeal.allergenStatus, 'ingredient_list_checked_label_check_required');
  assert.equal(oatmeal.servings, 1);
  assert.equal(oatmeal.source, 'https://www.gastronom.ru/recipe/61117/ovsyanaya-kasha-s-yagodami');

  const result = require('../allergen-engine.js').assessDish({
    dish: oatmeal,
    person: { allergies: ['tree_nuts'], intolerances: [] },
    allergyBlockedIngredients: allergenDictionary,
    intoleranceBlockedIngredients: {},
    ingredientMatchesPreference: (ingredient, blocked) =>
      String(ingredient || '').toLocaleLowerCase('ru') === String(blocked || '').toLocaleLowerCase('ru'),
    adaptationRules: {},
    getLinkedProductRestrictionConflict: () => null
  });

  assert.equal(result.status, 'review_required');
  assert.ok(result.reviewReasons.some(reason =>
    reason.reason === 'product_labels_or_cross_contact_require_review'
  ));
});


test('source-checked avocado toast preserves quail-egg and cereal allergens with label review', () => {
  const toast = dishes.find(dish => dish.id === 23);
  assert.ok(toast, 'avocado toast record exists');
  assert.equal(toast.name, 'Авокадо-тост с перепелиными яйцами');
  assert.equal(toast.recipeStatus, 'source_checked_test');
  assert.equal(toast.ingredientDataStatus, 'source_quantities_with_volume_measures');
  assert.equal(toast.allergenStatus, 'ingredient_list_checked_label_check_required');
  assert.equal(toast.servings, 1);
  assert.deepEqual(toast.allergenCandidates, ['eggs', 'gluten_cereals']);
  assert.equal(toast.caloriesPerServing, 391.8);
  assert.equal(toast.servingWeightGrams, null);
  assert.equal(toast.caloriesPer100g, null);
  assert.equal(toast.source, 'https://www.gastronom.ru/recipe/61675/avokado-tost-s-perepelinymi-iaitsami');

  const result = require('../allergen-engine.js').assessDish({
    dish: toast,
    person: { allergies: ['tree_nuts'], intolerances: [] },
    allergyBlockedIngredients: allergenDictionary,
    intoleranceBlockedIngredients: {},
    ingredientMatchesPreference: (ingredient, blocked) =>
      String(ingredient || '').toLocaleLowerCase('ru') === String(blocked || '').toLocaleLowerCase('ru'),
    adaptationRules: {},
    getLinkedProductRestrictionConflict: () => null
  });

  assert.equal(result.status, 'review_required');
  assert.ok(result.reviewReasons.some(reason =>
    reason.reason === 'product_labels_or_cross_contact_require_review'
  ));
});
