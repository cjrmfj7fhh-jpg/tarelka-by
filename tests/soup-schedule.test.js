const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = html.indexOf('    function hasAnyScheduledSoup(');
const end = html.indexOf('    function buildSoupSchedule(', start);

if (start < 0 || end < 0) {
  throw new Error('Could not locate the soup schedule availability helpers');
}

const source = html.slice(start, end);
const helpers = new Function(source + '\nreturn { hasAnyScheduledSoup, shouldShowSoupAvailabilityNote };')();

test('shared soup schedule counts as an available soup plan', () => {
  assert.equal(helpers.hasAnyScheduledSoup([{ soup: { id: 1 }, batch: 0 }, null], new Map()), true);
});

test('personal soup schedules count even when no shared soup is available', () => {
  const personal = new Map([
    ['person-a', [null, { soup: { id: 2 }, batch: 0 }]],
    ['person-b', [null, null]]
  ]);
  assert.equal(helpers.hasAnyScheduledSoup(Array(7).fill(null), personal), true);
});

test('no shared or personal schedules means no soup plan', () => {
  const personal = new Map([
    ['person-a', Array(7).fill(null)],
    ['person-b', Array(7).fill(null)]
  ]);
  assert.equal(helpers.hasAnyScheduledSoup(Array(7).fill(null), personal), false);
});

test('missing personal schedules are handled safely', () => {
  assert.equal(helpers.hasAnyScheduledSoup(null, null), false);
});

test('packed-only lunches do not trigger a missing-soup warning', () => {
  assert.equal(helpers.shouldShowSoupAvailabilityNote(0, '2-3', Array(7).fill(null), new Map()), false);
});

test('the user setting to never serve soup suppresses the warning', () => {
  assert.equal(helpers.shouldShowSoupAvailabilityNote(2, 'never', Array(7).fill(null), new Map()), false);
});

test('home lunches trigger a warning only when neither shared nor personal soup exists', () => {
  assert.equal(helpers.shouldShowSoupAvailabilityNote(2, '2-3', Array(7).fill(null), new Map()), true);
  assert.equal(helpers.shouldShowSoupAvailabilityNote(2, '2-3', Array(7).fill(null),
    new Map([['person-a', [null, { soup: { id: 3 } }]]])), false);
});
