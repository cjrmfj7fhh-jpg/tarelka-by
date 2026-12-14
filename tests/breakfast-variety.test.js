const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = html.indexOf('    function createDishVarietyPicker()');
if (start < 0) throw new Error('Missing createDishVarietyPicker');
const end = html.indexOf('\\n    function ', start + 12);
if (end < 0) throw new Error('Could not locate end of createDishVarietyPicker');
const createDishVarietyPicker = new Function(
  html.slice(start, end) + '\\nreturn createDishVarietyPicker;'
)();

function planWeek(count) {
  const pick = createDishVarietyPicker();
  const dishes = Array.from({ length: count }, (_, index) => ({
    id: String.fromCharCode(65 + index),
    caloriesPerServing: 300
  }));
  return Array.from({ length: 7 }, (_, day) =>
    pick(dishes, 'breakfast', day, ['person-a'], 300)?.id ?? null
  );
}

test('three available breakfasts are rotated without repeating inside the three-day gap', () => {
  const week = planWeek(3);
  assert.deepEqual(week, ['A', 'B', 'C', 'A', 'B', 'C', 'A']);
  for (let day = 3; day < week.length; day++) {
    assert.notEqual(week[day], week[day - 1]);
    assert.notEqual(week[day], week[day - 2]);
  }
});

test('two available breakfasts alternate across the week', () => {
  assert.deepEqual(planWeek(2), ['A', 'B', 'A', 'B', 'A', 'B', 'A']);
});

test('one available breakfast fills the week instead of creating empty slots', () => {
  assert.deepEqual(planWeek(1), ['A', 'A', 'A', 'A', 'A', 'A', 'A']);
});
