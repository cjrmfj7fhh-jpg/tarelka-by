const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = html.indexOf('    function dishContainsDislikedIngredient(');
const middle = html.indexOf('    function getDishesForPerson(', start);
const end = html.indexOf('    function getFamilyCompatibleDishes(', middle);

if (start < 0 || middle < 0 || end < 0) {
  throw new Error('Could not locate the preference filtering functions in index.html');
}

const source = html.slice(start, end);
const getDishesForPerson = new Function(
  'getDishPreferenceMatches',
  'adaptDishForPerson',
  'isDishCompatibleWithDiet',
  source + '\nreturn getDishesForPerson;'
)(
  (dish, disliked) => {
    const names = (dish.ingredients || []).map(item =>
      Array.isArray(item) ? item[0] : item && (item.name || item.ingredient) || item
    );
    return names.filter(name => disliked.some(value =>
      String(name).toLocaleLowerCase('ru') === String(value).toLocaleLowerCase('ru')
    ));
  },
  dish => dish.adaptedDish || dish,
  () => true
);

test('original disliked ingredients are excluded before adaptation', () => {
  let adaptationCalls = 0;
  const filter = new Function(
    'getDishPreferenceMatches',
    'adaptDishForPerson',
    'isDishCompatibleWithDiet',
    source + '\nreturn getDishesForPerson;'
  )(
    (dish, disliked) => (dish.ingredients || []).filter(name => disliked.includes(name)),
    dish => { adaptationCalls++; return dish.adaptedDish || dish; },
    () => true
  );
  const result = filter(
    [{ ingredients: ['chicken'], adaptedDish: { ingredients: ['rice'] } }],
    { dislikedIngredients: ['chicken'] }
  );
  assert.equal(result.length, 0);
  assert.equal(adaptationCalls, 0);
});

test('disliked ingredients introduced by an adaptation are excluded afterwards', () => {
  const result = getDishesForPerson(
    [{ ingredients: ['rice'], adaptedDish: { ingredients: ['chicken'] } }],
    { dislikedIngredients: ['chicken'] }
  );
  assert.equal(result.length, 0);
});

test('an adapted dish remains available when its final ingredients respect dislikes', () => {
  const result = getDishesForPerson(
    [{ ingredients: ['rice'], adaptedDish: { ingredients: ['tofu'] } }],
    { dislikedIngredients: ['chicken'] }
  );
  assert.equal(result.length, 1);
  assert.deepEqual(result[0].ingredients, ['tofu']);
});


const dietStart = html.indexOf('    function isDishCompatibleWithDiet(');
const dietEnd = html.indexOf('    function isDishCompatibleWithPerson(', dietStart);
if (dietStart < 0 || dietEnd < 0) {
  throw new Error('Could not locate the shared diet compatibility predicate');
}
const dietSource = html.slice(dietStart, dietEnd);
const isDishCompatibleWithDiet = new Function(dietSource + '\nreturn isDishCompatibleWithDiet;')();

test('personal fallback rejects meat dishes for vegetarian profiles', () => {
  assert.equal(isDishCompatibleWithDiet({ tags: ['meat'] }, { dietType: 'vegetarian' }), false);
});

test('personal fallback rejects animal products for vegan profiles unless tagged vegan', () => {
  assert.equal(isDishCompatibleWithDiet({ tags: ['vegetarian'] }, { dietType: 'vegan' }), false);
  assert.equal(isDishCompatibleWithDiet({ tags: ['vegan', 'vegetarian'] }, { dietType: 'vegan' }), true);
});

test('pescetarian profiles accept fish, seafood and plant-based dishes only', () => {
  assert.equal(isDishCompatibleWithDiet({ tags: ['fish'] }, { dietType: 'fish' }), true);
  assert.equal(isDishCompatibleWithDiet({ tags: ['seafood'] }, { dietType: 'fish' }), true);
  assert.equal(isDishCompatibleWithDiet({ tags: ['vegetarian'] }, { dietType: 'fish' }), true);
  assert.equal(isDishCompatibleWithDiet({ tags: ['meat'] }, { dietType: 'fish' }), false);
});

test('personal fallback applies diet filtering before allergy adaptation', () => {
  const start = html.indexOf('    function getDishesForPerson(');
  const end = html.indexOf('    function getFamilyCompatibleDishes(', start);
  const source = html.slice(start, end);
  assert.ok(source.indexOf('.filter(dish => isDishCompatibleWithDiet(dish, person))') >= 0);
  assert.ok(source.indexOf('.filter(dish => isDishCompatibleWithDiet(dish, person))') <
    source.indexOf('.map(dish => adaptDishForPerson(dish, person))'));
});
