const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = html.indexOf('    function buildDinnerMealSelections(');
const end = html.indexOf('    function generatePlan()', start);

if (start < 0 || end < 0) {
  throw new Error('Could not locate buildDinnerMealSelections');
}

const source = html.slice(start, end);
const buildDinnerMealSelections = new Function(
  source + '\\nreturn buildDinnerMealSelections;'
)();

const persons = [{ id: 'person-a' }, { id: 'person-b' }];

test('family dinner creates exactly one shared meal for all selected household members', () => {
  const meals = buildDinnerMealSelections(['family-dinner'], persons);
  assert.equal(meals.length, 1);
  assert.equal(meals[0].group, 'Общий');
  assert.deepEqual(meals[0].personIds, ['person-a', 'person-b']);
});

test('individual dinner creates one separate meal per person', () => {
  const meals = buildDinnerMealSelections(['self-dinner'], persons);
  assert.equal(meals.length, 2);
  assert.ok(meals.every(meal => meal.group === 'Личный' && meal.personIds.length === 1));
  assert.deepEqual(meals.map(meal => meal.personIds[0]), ['person-a', 'person-b']);
});

test('stale conflicting dinner modes resolve to one shared family meal', () => {
  const meals = buildDinnerMealSelections(['self-dinner', 'family-dinner'], persons);
  assert.equal(meals.length, 1);
  assert.equal(meals[0].group, 'Общий');
  assert.deepEqual(meals[0].personIds, ['person-a', 'person-b']);
});

test('no dinner selection creates no dinner meals', () => {
  assert.deepEqual(buildDinnerMealSelections([], persons), []);
});

test('shared dinner does not create an empty household meal', () => {
  assert.deepEqual(buildDinnerMealSelections(['family-dinner'], []), []);
});
