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
  dish => dish.adaptedDish || dish
);

test('original disliked ingredients are excluded before adaptation', () => {
  let adaptationCalls = 0;
  const filter = new Function(
    'getDishPreferenceMatches',
    'adaptDishForPerson',
    source + '\nreturn getDishesForPerson;'
  )(
    (dish, disliked) => (dish.ingredients || []).filter(name => disliked.includes(name)),
    dish => { adaptationCalls++; return dish.adaptedDish || dish; }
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
