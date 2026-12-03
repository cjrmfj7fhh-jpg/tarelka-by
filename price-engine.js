(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.TarelkaPriceEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const STALE_AFTER_MS = 36 * 60 * 60 * 1000;
  const UNIT_TO_BASE = Object.freeze({
    g: { key: 'mass', factor: 1 }, kg: { key: 'mass', factor: 1000 },
    ml: { key: 'volume', factor: 1 }, l: { key: 'volume', factor: 1000 },
    piece: { key: 'piece', factor: 1 }, pack: { key: 'pack', factor: 1 }
  });
  function toBaseQuantity(quantity, unit) {
    const definition = UNIT_TO_BASE[unit], value = Number(quantity);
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
    const validRequirements = Array.isArray(requirements) ? requirements : [];
    const validOffers = (Array.isArray(offers) ? offers : []).filter(offer =>
      validateOffer(offer) && (allowStale || isFreshOffer(offer, now)) && offer.inStock !== false
    );
    const storeIds = [...new Set([
      ...validOffers.map(offer => offer.storeId),
      ...validRequirements.filter(item => item && item.storeId).map(item => item.storeId)
    ])];
    const stores = storeIds.map(storeId => {
      const result = { storeId, totalByn: 0, pricedItems: [], unmatchedItems: [], coveredItems: 0, isComplete: false };
      validRequirements.forEach(item => {
        const required = toBaseQuantity(item && item.quantity, item && item.unit);
        if (!item || !item.productKey || !required || required.quantity <= 0) {
          result.unmatchedItems.push({ item, reason: 'invalid_requirement' });
          return;
        }
        const candidates = validOffers.filter(offer =>
          offer.storeId === storeId &&
          offer.productKey === item.productKey &&
          (!item.variantKey || offer.variantKey === item.variantKey)
        ).map(offer => {
          const pack = toBaseQuantity(offer.packageQuantity, offer.packageUnit);
          if (!pack || pack.dimension !== required.dimension) return null;
          const packages = Math.ceil(required.quantity / pack.quantity);
          const lineTotalByn = Math.round(packages * Number(offer.priceByn) * 100) / 100;
          return { offer, packages, lineTotalByn };
        }).filter(Boolean).sort((a, b) => a.lineTotalByn - b.lineTotalByn);
        if (!candidates.length) {
          result.unmatchedItems.push({ item, reason: 'no_fresh_exact_match' });
          return;
        }
        const chosen = candidates[0];
        result.pricedItems.push({
          productKey: item.productKey,
          title: chosen.offer.title || item.name || item.productKey,
          packages: chosen.packages,
          packageQuantity: Number(chosen.offer.packageQuantity),
          packageUnit: chosen.offer.packageUnit,
          priceByn: Number(chosen.offer.priceByn),
          lineTotalByn: chosen.lineTotalByn,
          observedAt: chosen.offer.observedAt,
          productUrl: chosen.offer.productUrl || null
        });
      });
      result.totalByn = Math.round(result.pricedItems.reduce((sum, item) => sum + item.lineTotalByn, 0) * 100) / 100;
      result.coveredItems = result.pricedItems.length;
      result.isComplete = result.unmatchedItems.length === 0 && validRequirements.length > 0;
      return result;
    }).sort((a, b) => a.totalByn - b.totalByn);
    const unmatched = validRequirements.filter(item =>
      !stores.some(store => store.pricedItems.some(line => line.productKey === item.productKey))
    ).map(item => ({ item, reason: 'no_store_match' }));
    return { currency: 'BYN', stores, unmatched, generatedAt: new Date(now).toISOString(), staleAfterHours: STALE_AFTER_MS / 3600000 };
  }
  return Object.freeze({ toBaseQuantity, isFreshOffer, validateOffer, calculateStoreBasket, STALE_AFTER_MS });
});
