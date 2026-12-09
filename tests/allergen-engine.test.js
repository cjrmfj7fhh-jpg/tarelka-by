const test = require('node:test');
const assert = require('node:assert/strict');
const engine = require('../allergen-engine.js');

const allergyBlockedIngredients = {
  milk: ['Молоко', 'Йогурт', 'Сыр'],
  tree_nuts: ['Орехи', 'Грецкие орехи'],
  fish: ['Рыба', 'Треска'],
  gluten_cereals: ['Пшеница', 'Пшеничная мука', 'Макароны', 'Вермишель', 'Лапша']
};
const intoleranceBlockedIngredients = {
  lactose: ['Молоко', 'Йогурт'],
  gluten_intolerance: ['Пшеница', 'Макароны', 'Вермишель', 'Лапша']
};
const matcher = (ingredient, restrictionIngredient) =>
  String(ingredient || '').toLocaleLowerCase('ru') === String(restrictionIngredient || '').toLocaleLowerCase('ru');

function sourceCheckedDish(overrides = {}) {
  return {
    id: 10,
    name: 'Тестовое блюдо',
    ingredients: [['Овсяные хлопья', 50, 'г'], ['Яблоко', 100, 'г']],
    recipeStatus: 'source_checked_test',
    ingredientDataStatus: 'source_quantities_with_volume_measures',
    allergenStatus: 'ingredient_list_checked_label_check_required',
    caloriesPerServing: 200,
    proteinPerServing: 8,
    fatPerServing: 4,
    carbsPerServing: 30,
    ...overrides
  };
}

function assess(dish, person, extra = {}) {
  return engine.assessDish({
    dish,
    person,
    allergyBlockedIngredients,
    intoleranceBlockedIngredients,
    ingredientMatchesPreference: matcher,
    adaptationRules: {},
    getLinkedProductRestrictionConflict: () => null,
    ...extra
  });
}

test('no restrictions do not invoke an allergy gate', () => {
  const result = assess({ ingredients: [] }, { allergies: [], intolerances: [] });
  assert.equal(result.status, 'clear');
});

test('source-checked recipe with no direct allergen is review_required, not silently verified', () => {
  const result = assess(sourceCheckedDish(), { allergies: ['tree_nuts'] });
  assert.equal(result.status, 'review_required');
  assert.ok(result.reviewReasons.some(reason => reason.reason === 'product_labels_or_cross_contact_require_review'));
});

test('draft or incomplete composition remains blocked', () => {
  const dish = sourceCheckedDish({ recipeStatus: 'needs_review' });
  const result = assess(dish, { allergies: ['tree_nuts'] });
  assert.equal(result.status, 'blocked');
  assert.equal(result.reason, 'unverified_recipe_composition');
});

test('direct allergen without an explicit recipe-specific rule is blocked', () => {
  const dish = sourceCheckedDish({ ingredients: [['Йогурт', 100, 'г']] });
  const result = assess(dish, { allergies: ['milk'] });
  assert.equal(result.status, 'blocked');
  assert.equal(result.reason, 'allergen_without_validated_substitution');
});

test('explicit adaptation is returned with review status and never reuses original nutrition', () => {
  const dish = sourceCheckedDish({
    ingredients: [['Молоко', 200, 'мл'], ['Овсяные хлопья', 50, 'г']]
  });
  const result = assess(dish, { allergies: ['milk'] }, {
    adaptationRules: {
      10: { milk: {
        removeIngredients: ['Молоко'],
        replacementIngredients: [['Вода', null, 'вместо молока']],
        note: 'Молоко заменено водой.'
      } }
    }
  });
  assert.equal(result.status, 'adapted_review_required');
  const adapted = engine.adaptDish({ dish, assessment: result, ingredientMatchesPreference: matcher });
  assert.ok(adapted.ingredients.some(item => item[0] === 'Вода'));
  assert.ok(!adapted.ingredients.some(item => item[0] === 'Молоко'));
  assert.equal(adapted.caloriesPerServing, null);
  assert.equal(adapted.proteinPerServing, null);
  assert.equal(adapted.nutritionStatus, 'adapted_estimate_pending');
});

test('an explicit adaptation can remove a linked allergen product before label checks', () => {
  const dish = sourceCheckedDish({
    ingredients: [['Ореховая заправка', 30, 'г'], ['Овощи', 150, 'г']],
    allergenCandidates: ['tree_nuts']
  });
  const result = assess(dish, { allergies: ['tree_nuts'] }, {
    adaptationRules: {
      10: { tree_nuts: {
        removeIngredients: ['Ореховая заправка'],
        replacementIngredients: [['Оливковое масло', null, 'вместо заправки']],
        note: 'Ореховая заправка исключена.'
      } }
    },
    getLinkedProductRestrictionConflict: currentDish =>
      currentDish.ingredients.some(item => item[0] === 'Ореховая заправка')
        ? { reason: 'linked_product_contains_allergen', ingredient: 'Ореховая заправка' }
        : null
  });
  assert.equal(result.status, 'adapted_review_required');
  const adapted = engine.adaptDish({ dish, assessment: result, ingredientMatchesPreference: matcher });
  assert.ok(!adapted.ingredients.some(item => item[0] === 'Ореховая заправка'));
  assert.ok(adapted.ingredients.some(item => item[0] === 'Оливковое масло'));
});

test('linked product conflict still blocks when the explicit rule does not remove that component', () => {
  const dish = sourceCheckedDish({ ingredients: [['Ореховая заправка', 30, 'г']] });
  const result = assess(dish, { allergies: ['tree_nuts'] }, {
    adaptationRules: {
      10: { tree_nuts: {
        removeIngredients: ['Орехи'],
        replacementIngredients: []
      } }
    },
    getLinkedProductRestrictionConflict: () => ({
      reason: 'linked_product_contains_allergen',
      ingredient: 'Ореховая заправка'
    })
  });
  assert.equal(result.status, 'blocked');
  assert.equal(result.reason, 'linked_product_contains_allergen');
});

test('a second linked product conflict is checked after the first component is removed', () => {
  const dish = sourceCheckedDish({
    ingredients: [['Ореховая заправка', 30, 'г'], ['Майонез', 20, 'г']]
  });
  const result = assess(dish, { allergies: ['tree_nuts'] }, {
    adaptationRules: {
      10: { tree_nuts: {
        removeIngredients: ['Ореховая заправка'],
        replacementIngredients: []
      } }
    },
    getLinkedProductRestrictionConflict: currentDish => {
      const names = currentDish.ingredients.map(item => item[0]);
      if (names.includes('Ореховая заправка')) {
        return { reason: 'linked_product_contains_allergen', ingredient: 'Ореховая заправка' };
      }
      if (names.includes('Майонез')) {
        return { reason: 'linked_product_label_unverified', ingredient: 'Майонез' };
      }
      return null;
    }
  });
  assert.equal(result.status, 'blocked');
  assert.equal(result.reason, 'linked_product_label_unverified');
});

test('an allergy adaptation can also resolve the same ingredient-level intolerance', () => {
  const dish = sourceCheckedDish({ ingredients: [['Молоко', 200, 'мл'], ['Овсяные хлопья', 50, 'г']] });
  const result = assess(dish, { allergies: ['milk'], intolerances: ['lactose'] }, {
    adaptationRules: {
      10: { milk: {
        removeIngredients: ['Молоко'],
        replacementIngredients: [['Вода', 200, 'мл']]
      } }
    }
  });
  assert.equal(result.status, 'adapted_review_required');
});

test('replacement conflicting with another selected allergy is blocked', () => {
  const dish = sourceCheckedDish({ ingredients: [['Молоко', 200, 'мл']] });
  const result = assess(dish, { allergies: ['milk', 'tree_nuts'] }, {
    adaptationRules: {
      10: { milk: {
        removeIngredients: ['Молоко'],
        replacementIngredients: [['Орехи', 200, 'мл']]
      } }
    }
  });
  assert.equal(result.status, 'blocked');
  assert.equal(result.reason, 'replacement_conflicts_with_another_restriction');
});

test('known contains or may-contain product evidence blocks', () => {
  const result = assess(sourceCheckedDish(), { allergies: ['tree_nuts'] }, {
    getLinkedProductRestrictionConflict: () => ({
      reason: 'linked_product_may_contain_allergen',
      ingredient: 'Йогурт'
    })
  });
  assert.equal(result.status, 'blocked');
  assert.equal(result.reason, 'linked_product_may_contain_allergen');
});

test('unverified package label blocks an allergic user until the exact label is checked', () => {
  const result = assess(sourceCheckedDish(), { allergies: ['tree_nuts'] }, {
    getLinkedProductRestrictionConflict: () => ({
      reason: 'linked_product_label_unverified',
      ingredient: 'Йогурт'
    })
  });
  assert.equal(result.status, 'blocked');
  assert.equal(result.reason, 'linked_product_label_unverified');
});

test('unknown allergen evidence in a linked product blocks instead of becoming a warning', () => {
  const result = assess(sourceCheckedDish(), { allergies: ['tree_nuts'] }, {
    getLinkedProductRestrictionConflict: () => ({
      reason: 'linked_product_allergen_unknown',
      ingredient: 'Соус'
    })
  });
  assert.equal(result.status, 'blocked');
  assert.equal(result.reason, 'linked_product_allergen_unknown');
});

test('unresolved linked product identity blocks', () => {
  const result = assess(sourceCheckedDish(), { allergies: ['tree_nuts'] }, {
    getLinkedProductRestrictionConflict: () => ({
      reason: 'unresolved_linked_product',
      ingredient: 'Приправа'
    })
  });
  assert.equal(result.status, 'blocked');
  assert.equal(result.reason, 'unresolved_linked_product');
});

test('unverified linked product label blocks an intolerance profile too', () => {
  const result = assess(sourceCheckedDish(), { intolerances: ['lactose'] }, {
    getLinkedProductRestrictionConflict: () => ({
      reason: 'linked_product_label_unverified_for_intolerance',
      ingredient: 'Соус'
    })
  });
  assert.equal(result.status, 'blocked');
  assert.equal(result.reason, 'linked_product_label_unverified_for_intolerance');
});

test('ingredient metadata conflict is blocked even when ingredient matching misses', () => {
  const dish = sourceCheckedDish({ allergens: ['tree_nuts'] });
  const result = assess(dish, { allergies: ['tree_nuts'] });
  assert.equal(result.status, 'blocked');
  assert.equal(result.reason, 'allergen_metadata_conflicts_with_ingredient_list');
});

test('vermicelli is blocked for gluten-cereal allergy', () => {
  const dish = sourceCheckedDish({
    ingredients: [['Вермишель', 50, 'г']],
    allergenCandidates: ['gluten_cereals']
  });
  const result = assess(dish, { allergies: ['gluten_cereals'] });
  assert.equal(result.status, 'blocked');
  assert.equal(result.reason, 'allergen_without_validated_substitution');
});

test('vermicelli is blocked for gluten intolerance', () => {
  const dish = sourceCheckedDish({ ingredients: [['Вермишель', 50, 'г']] });
  const result = assess(dish, { intolerances: ['gluten_intolerance'] });
  assert.equal(result.status, 'blocked');
  assert.equal(result.reason, 'intolerance_ingredient_match');
});

test('intolerance direct match is blocked and is not auto-adapted', () => {
  const dish = sourceCheckedDish({ ingredients: [['Молоко', 200, 'мл']] });
  const result = assess(dish, { intolerances: ['lactose'] }, {
    adaptationRules: {
      10: { lactose: {
        removeIngredients: ['Молоко'],
        replacementIngredients: [['Вода', 200, 'мл']]
      } }
    }
  });
  assert.equal(result.status, 'blocked');
  assert.equal(result.reason, 'intolerance_ingredient_match');
});
