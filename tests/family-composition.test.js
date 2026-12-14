const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = html.indexOf('    function buildFamilyComposition(');
const end = html.indexOf('    function getFamilyCompositionShoppingIngredients(', start);

if (start < 0 || end < 0) {
  throw new Error('Could not locate buildFamilyComposition');
}

const source = html.slice(start, end);
const buildFamilyComposition = new Function(
  'isDishCompatibleWithPerson',
  'dishContainsDislikedIngredient',
  source + '\nreturn buildFamilyComposition;'
)(
  (dish, person) => {
    const tags = dish.tags || [];
    const dietAllowed = person.dietType !== 'vegan' || tags.includes('vegan');
    const allergyClear = dish.allergenStatus === 'verified';
    return dietAllowed && allergyClear;
  },
  (dish, person) => (dish.ingredients || []).some(name =>
    (person.dislikedIngredients || []).includes(name)
  )
);

const household = [
  { id: 'vegan', dietType: 'vegan', dislikedIngredients: [] },
  { id: 'omnivore', dietType: 'omnivore', dislikedIngredients: [] }
];

const veganBaseDish = {
  id: 'shared-bowl',
  name: 'Общая овощная основа',
  familyComposition: {
    base: {
      name: 'Чечевичная основа',
      ingredients: ['чечевица', 'овощи'],
      tags: ['vegan'],
      allergenStatus: 'verified'
    },
    addOns: [
      {
        id: 'chicken-addon',
        name: 'Курица отдельно',
        eligibleDietTypes: ['omnivore'],
        ingredients: ['курица'],
        tags: ['meat'],
        allergenStatus: 'verified'
      }
    ]
  }
};

test('vegan and omnivore can share a vegan base with a separate omnivore add-on', () => {
  const result = buildFamilyComposition(veganBaseDish, household);
  assert.ok(result);
  assert.deepEqual(result.base.ingredients, ['чечевица', 'овощи']);
  assert.deepEqual(result.personAddOns.find(item => item.personId === 'vegan').addOns, []);
  assert.deepEqual(
    result.personAddOns.find(item => item.personId === 'omnivore').addOns.map(item => item.id),
    ['chicken-addon']
  );
});

test('a base incompatible with one household member rejects the family composition', () => {
  const dish = {
    ...veganBaseDish,
    familyComposition: {
      ...veganBaseDish.familyComposition,
      base: { ...veganBaseDish.familyComposition.base, tags: ['vegetarian'] }
    }
  };
  assert.equal(buildFamilyComposition(dish, household), null);
});

test('an unsuitable optional add-on is omitted without removing the shared base', () => {
  const dish = {
    ...veganBaseDish,
    familyComposition: {
      ...veganBaseDish.familyComposition,
      addOns: [{
        id: 'unverified-addon',
        eligibleDietTypes: ['omnivore'],
        ingredients: ['готовый соус'],
        tags: ['meat'],
        allergenStatus: 'needs_review'
      }]
    }
  };
  const result = buildFamilyComposition(dish, household);
  assert.ok(result);
  assert.deepEqual(result.personAddOns.find(item => item.personId === 'omnivore').addOns, []);
});

test('a disliked ingredient in the shared base rejects the family composition', () => {
  const persons = [
    { id: 'vegan', dietType: 'vegan', dislikedIngredients: ['чечевица'] },
    household[1]
  ];
  assert.equal(buildFamilyComposition(veganBaseDish, persons), null);
});


const componentsStart = html.indexOf('    function getFamilyCompositionComponents(');
const componentsEnd = html.indexOf('    // Перемешиваем варианты', componentsStart);
if (componentsStart < 0 || componentsEnd < 0) {
  throw new Error('Could not locate getFamilyCompositionComponents');
}
const componentsSource = html.slice(componentsStart, componentsEnd);
const getFamilyCompositionComponents = new Function(
  'buildFamilyComposition',
  'getMealCalorieBudget',
  'getPersonLabel',
  componentsSource + '\\nreturn getFamilyCompositionComponents;'
)(
  buildFamilyComposition,
  () => 300,
  person => person.name || person.id
);

test('family composition shopping components scale servings for base and only assigned add-ons', () => {
  const people = [
    { id: 'vegan', name: 'Вера', dietType: 'vegan', dislikedIngredients: [] },
    { id: 'omnivore', name: 'Олег', dietType: 'omnivore', dislikedIngredients: [] }
  ];
  const dish = {
    id: 'family-meal',
    familyComposition: {
      base: {
        name: 'Общая основа',
        ingredients: ['чечевица'],
        tags: ['vegan'],
        allergenStatus: 'verified',
        caloriesPerServing: 200
      },
      addOns: [{
        id: 'meat-addon',
        name: 'Мясная добавка',
        eligibleDietTypes: ['omnivore'],
        ingredients: ['говядина'],
        tags: ['meat'],
        allergenStatus: 'verified',
        caloriesPerServing: 100
      }]
    }
  };

  const components = getFamilyCompositionComponents(dish, people, 2, 'lunch', 'main', false);
  assert.equal(components.length, 2);
  const base = components.find(item => item.componentType === 'base');
  const addOn = components.find(item => item.componentType === 'addOn');
  assert.equal(base.plannedServings, 4);
  assert.equal(addOn.plannedServings, 2);
  assert.deepEqual(addOn.personLabels, ['Олег']);
  assert.equal(base.portionScale, 1.25);
  assert.equal(addOn.portionScale, 1);
});
