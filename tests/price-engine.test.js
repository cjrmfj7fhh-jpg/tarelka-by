'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const engine = require('../price-engine');

const now = Date.parse('2026-12-03T08:00:00Z');
const fresh = new Date(now - 60 * 60 * 1000).toISOString();
const baseOffer = {
  storeId: 'store-a', productKey: 'rice-white', title: 'Рис белый',
  packageQuantity: 900, packageUnit: 'g', priceByn: 3.6,
  inStock: true, observedAt: fresh, productUrl: 'https://shop.example/rice'
};

test('converts kg to grams and litres to millilitres', () => {
  assert.deepEqual(engine.toBaseQuantity(1.5, 'kg'), { quantity: 1500, dimension: 'mass' });
  assert.deepEqual(engine.toBaseQuantity(0.75, 'l'), { quantity: 750, dimension: 'volume' });
});

test('rejects invalid and non-HTTPS offers', () => {
  assert.equal(engine.validateOffer({ ...baseOffer, productUrl: 'javascript:alert(1)' }), false);
  assert.equal(engine.validateOffer({ ...baseOffer, priceByn: -1 }), false);
});

test('rounds package count up and calculates BYN total', () => {
  const result = engine.calculateStoreBasket(
    [{ productKey: 'rice-white', quantity: 1000, unit: 'g' }],
    [baseOffer],
    { now }
  );
  assert.equal(result.stores.length, 1);
  assert.equal(result.stores[0].pricedItems[0].packages, 2);
  assert.equal(result.stores[0].totalByn, 7.2);
});

test('does not match different product variants or stale offers', () => {
  const stale = { ...baseOffer, observedAt: new Date(now - 48 * 3600000).toISOString() };
  const differentVariant = { ...baseOffer, variantKey: 'brown' };
  const result = engine.calculateStoreBasket(
    [{ productKey: 'rice-white', variantKey: 'white', quantity: 500, unit: 'g' }],
    [stale, differentVariant],
    { now }
  );
  assert.equal(result.stores.length, 1);
  assert.equal(result.stores[0].pricedItems.length, 0);
  assert.equal(result.stores[0].unmatchedItems.length, 1);
  assert.equal(result.unmatched.length, 1);
});

test('keeps unavailable products out of the priced total', () => {
  const result = engine.calculateStoreBasket(
    [{ productKey: 'rice-white', quantity: 500, unit: 'g' }, { productKey: 'milk-32', quantity: 1, unit: 'l' }],
    [{ ...baseOffer }],
    { now }
  );
  assert.equal(result.stores[0].totalByn, 3.6);
  assert.equal(result.unmatched.length, 1);
  assert.equal(result.stores[0].isComplete, false);
});

test('chooses one cheapest exact offer instead of double-counting variants', () => {
  const cheaper = { ...baseOffer, priceByn: 3.1 };
  const result = engine.calculateStoreBasket(
    [{ productKey: 'rice-white', quantity: 500, unit: 'g' }],
    [baseOffer, cheaper],
    { now }
  );
  assert.equal(result.stores[0].pricedItems.length, 1);
  assert.equal(result.stores[0].totalByn, 3.1);
});

test('tracks incomplete coverage separately for each store', () => {
  const secondStore = { ...baseOffer, storeId: 'store-b', productKey: 'milk-32', packageQuantity: 1, packageUnit: 'l', priceByn: 2.5 };
  const result = engine.calculateStoreBasket(
    [{ productKey: 'rice-white', quantity: 500, unit: 'g' }, { productKey: 'milk-32', quantity: 1, unit: 'l' }],
    [baseOffer, secondStore],
    { now }
  );
  assert.equal(result.stores.length, 2);
  assert.equal(result.stores.every(store => store.isComplete === false), true);
  assert.equal(result.stores.find(store => store.storeId === 'store-a').unmatchedItems.length, 1);
  assert.equal(result.stores.find(store => store.storeId === 'store-b').unmatchedItems.length, 1);
});
