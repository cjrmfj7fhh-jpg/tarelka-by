(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.TarelkaPriceEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const STALE_AFTER_MS = 36 * 60 * 60 * 1000;
  const UNIT_TO_BASE = Object.freeze({
    g: { key: 'mass', factor: 1 },
    kg: { key: 'mass', factor: 1000 },
    ml: { key: 'volume', factor: 1 },
    l: { key: 'volume', factor: 1000 },
    piece: { key: 'piece', factor: 1 },
    pack: { key: 'pack', factor: 1 }
  });

  function toBaseQuantity(quantity, unit) {
    const definition = UNIT_TO_BASE[unit];
    const value = Number(quantity);
    if (!definition || !Number.isFinite(value) || value < 0) return null;
    return { quantity: value * definition.factor, dimension: definition.key };
  }

  function isFreshOffer(offer, now = Date.now()) {
    const timestamp = Date.parse(offer && offer.observedAt);
    return Number.isFinite(timestamp) && timestamp <= now && now - timestamp <= STALE_AFTER_MS;
  }

  function validateOffer(offer) {
    if (!offer || typeof offer !== 'object') return false;
    if (typeof offer.storeId !== 'string' || !offer.storeId.trim()) return false;
    if (typeof offer.productKey !== 'string' || !offer.productKey.trim()) return false;
    if (typeof offer.packageUnit !== 'string' || !UNIT_TO_BASE[offer.packageUnit]) return false;
    if (!Number.isFinite(Number(offer.packageQuantity)) || Number(offer.packageQuantity) <= 0) return false;
    if (!Number.isFinite(Number(offer.priceByn)) || Number(offer.priceByn) < 0) return false;
    if (typeof offer.observedAt !== 'string' || !Number.isFinite(Date.parse(offer.observedAt))) return false;
    if (offer.productUrl && !/^https:\/\//i.test(offer.productUrl)) return false;
    return true;
  }

  function calculateStoreBasket(requirements, offers, options = {}) {
    const now = Number.isFinite(options.now) ? options.now : Date.now();
    const allowStale = options.allowStale === true;
    const stores = new Map();
    const unmatched = [];

    (Array.isArray(requirements) ? requirements : []).forEach(item => {
      const required = toBaseQuantity(item && item.quantity, item && item.unit);
      if (!item || !item.productKey || !required || required.quantity <= 0) {
        unmatched.push({ item, reason: 'invalid_requirement' });
        return;
      }
      const candidates = (Array.isArray(offers) ? offers : []).filter(offer =>
        validateOffer(offer) &&
        offer.productKey === item.productKey &&
        (!item.variantKey || offer.variantKey === item.variantKey) &&
        (!item.storeId || offer.storeId === item.storeId) &&
        (allowStale || isFreshOffer(offer, now)) &&
        offer.inStock !== false
      );
      if (!candidates.length) {
        unmatched.push({ item, reason: 'no_fresh_exact_match' });
        return;
      }
      candidates.forEach(offer => {
        const pack = toBaseQuantity(offer.packageQuantity, offer.packageUnit);
        if (!pack || pack.dimension !== required.dimension) return;
        if (!stores.has(offer.storeId)) stores.set(offer.storeId, { storeId: offer.storeId, totalByn: 0, pricedItems: [], unmatchedItems: [] });
        const packages = Math.ceil(required.quantity / pack.quantity);
        const lineTotal = Math.round(packages * Number(offer.priceByn) * 100) / 100;
        stores.get(offer.storeId).pricedItems.push({
          productKey: item.productKey,
          title: offer.title || item.name || item.productKey,
          packages,
          packageQuantity: Number(offer.packageQuantity),
          packageUnit: offer.packageUnit,
          priceByn: Number(offer.priceByn),
          lineTotalByn: lineTotal,
          observedAt: offer.observedAt,
          productUrl: offer.productUrl || null
        });
      });
    });

    const results = [...stores.values()].map(store => {
      store.totalByn = Math.round(store.pricedItems.reduce((sum, item) => sum + item.lineTotalByn, 0) * 100) / 100;
      store.coveredItems = store.pricedItems.length;
      store.unmatchedItems = unmatched.map(entry => entry.item);
      store.isComplete = store.unmatchedItems.length === 0;
      return store;
    }).sort((a, b) => a.totalByn - b.totalByn);

    return {
      currency: 'BYN',
      stores: results,
      unmatched,
      generatedAt: new Date(now).toISOString(),
      staleAfterHours: STALE_AFTER_MS / 3600000
    };
  }

  return Object.freeze({ toBaseQuantity, isFreshOffer, validateOffer, calculateStoreBasket, STALE_AFTER_MS });
});
