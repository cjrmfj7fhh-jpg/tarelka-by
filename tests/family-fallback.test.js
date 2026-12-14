const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = html.indexOf('    function shouldUsePersonalMealFallback(');
const end = html.indexOf('    function hasAnyScheduledSoup(', start);

if (start < 0 || end < 0) {
  throw new Error('Could not locate the personal meal fallback decision helper');
}

const source = html.slice(start, end);
const shouldUsePersonalMealFallback = new Function(source + '\nreturn shouldUsePersonalMealFallback;')();

test('a compatible shared meal prevents unnecessary personal fallback', () => {
  assert.equal(shouldUsePersonalMealFallback([{ id: 'shared-neutral-meal' }]), false);
});

test('personal fallback is used when no shared meal is compatible', () => {
  assert.equal(shouldUsePersonalMealFallback([]), true);
});

test('invalid candidate collections fail closed to personal fallback', () => {
  assert.equal(shouldUsePersonalMealFallback(null), true);
});

test('family generator no longer lets unrelated like-dislike conflicts override a valid shared meal', () => {
  const generatorStart = html.indexOf('    function generatePlan()');
  const generatorEnd = html.indexOf('\n    function ', generatorStart + 30);
  const generator = html.slice(generatorStart, generatorEnd);
  assert.ok(generator.includes('if (shouldUsePersonalMealFallback(candidates))'));
  assert.ok(!generator.includes('hasCrossPersonPreferenceConflict'));
});
