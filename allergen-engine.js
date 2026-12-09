(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.TarelkaAllergenEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const VERIFIED_RECIPE_STATUSES = new Set(['verified', 'source_checked_test']);
  const VERIFIED_INGREDIENT_STATUSES = new Set(['verified', 'source_quantities_with_volume_measures']);
  const VERIFIED_ALLERGEN_STATUSES = new Set(['verified', 'ingredient_list_checked_label_check_required']);

  function ingredientNames(dish) {
    return Array.isArray(dish && dish.ingredients)
      ? dish.ingredients.map(item => Array.isArray(item) ? item[0] : (item && typeof item === 'object' ? item.name || item.ingredient : item))
        .filter(Boolean)
      : [];
  }

  function hasSourceCheckedComposition(dish) {
    return Boolean(
      ingredientNames(dish).length &&
      VERIFIED_RECIPE_STATUSES.has(dish.recipeStatus) &&
      VERIFIED_INGREDIENT_STATUSES.has(dish.ingredientDataStatus)
    );
  }

  function isBlockingLinkedProductReason(reason) {
    return [
      'linked_product_contains_allergen',
      'linked_product_may_contain_allergen',
      'linked_product_allergen_unknown',
      'linked_product_label_unverified',
      'linked_product_label_unverified_for_intolerance',
      'unresolved_linked_product'
    ].includes(reason);
  }

  function assessDish(input) {
    const {
      dish,
      person,
      allergyBlockedIngredients = {},
      intoleranceBlockedIngredients = {},
      adaptationRules = {},
      ingredientMatchesPreference,
      getLinkedProductRestrictionConflict
    } = input || {};
    const allergies = Array.isArray(person && person.allergies) ? person.allergies : [];
    const intolerances = Array.isArray(person && person.intolerances) ? person.intolerances : [];
    if (!allergies.length && !intolerances.length) return { status: 'clear', adaptations: [], reviewReasons: [] };

    const names = ingredientNames(dish);
    if (!names.length) return { status: 'blocked', reason: 'missing_ingredient_list', adaptations: [], reviewReasons: [] };
    if (!hasSourceCheckedComposition(dish)) {
      return { status: 'blocked', reason: 'unverified_recipe_composition', adaptations: [], reviewReasons: [] };
    }
    if (!VERIFIED_ALLERGEN_STATUSES.has(dish.allergenStatus)) {
      return { status: 'blocked', reason: 'allergen_evidence_not_source_checked', adaptations: [], reviewReasons: [] };
    }
    if (typeof ingredientMatchesPreference !== 'function') {
      return { status: 'blocked', reason: 'ingredient_matcher_unavailable', adaptations: [], reviewReasons: [] };
    }

    const adaptations = [];
    const reviewReasons = [];
    const linkedConflicts = [];
    const getLinkedConflict = typeof getLinkedProductRestrictionConflict === 'function'
      ? getLinkedProductRestrictionConflict
      : () => null;

    function checkLinkedProducts(key, type) {
      const conflict = getLinkedConflict(dish, key, type);
      if (!conflict) return;
      linkedConflicts.push({ restriction: key, ...conflict });
      // A linked composite product with unknown ingredients or an unverified
      // package label is not a review-only warning for an allergic/intolerant user.
      // It is an unresolved safety gate and must not enter that person's menu.
      if (isBlockingLinkedProductReason(conflict.reason)) {
        throw { status: 'blocked', reason: conflict.reason, linkedProductConflict: conflict };
      }
      throw { status: 'blocked', reason: conflict.reason || 'linked_product_conflict', linkedProductConflict: conflict };
    }

    try {
      for (const intolerance of intolerances) {
        const blockedNames = intoleranceBlockedIngredients[intolerance];
        if (!Array.isArray(blockedNames) || !blockedNames.length) {
          return { status: 'blocked', reason: 'unsupported_intolerance_type', restriction: intolerance, adaptations: [], reviewReasons };
        }
        checkLinkedProducts(intolerance, 'intolerance');
        const matches = names.filter(name => blockedNames.some(blocked => ingredientMatchesPreference(name, blocked)));
        if (matches.length) {
          return { status: 'blocked', reason: 'intolerance_ingredient_match', restriction: intolerance, matchedIngredients: matches, adaptations: [], reviewReasons };
        }
      }

      for (const allergen of allergies) {
        const blockedNames = allergyBlockedIngredients[allergen];
        if (!Array.isArray(blockedNames) || !blockedNames.length) {
          return { status: 'blocked', reason: 'unsupported_allergen_type', restriction: allergen, adaptations: [], reviewReasons };
        }
        checkLinkedProducts(allergen, 'allergy');
        const matches = names.filter(name => blockedNames.some(blocked => ingredientMatchesPreference(name, blocked)));
        const tagged = (dish.allergens || []).includes(allergen) || (dish.allergenCandidates || []).includes(allergen);

        if (matches.length) {
          const rule = adaptationRules[dish.id] && adaptationRules[dish.id][allergen];
          if (!rule || !Array.isArray(rule.removeIngredients) || !matches.every(name =>
            rule.removeIngredients.some(remove => ingredientMatchesPreference(name, remove))
          )) {
            return { status: 'blocked', reason: 'allergen_without_validated_substitution', restriction: allergen, matchedIngredients: matches, adaptations: [], reviewReasons };
          }
          const replacementNames = (rule.replacementIngredients || []).map(item =>
            Array.isArray(item) ? item[0] : item && item.name
          ).filter(Boolean);
          const replacementConflict = replacementNames.find(name =>
            allergies.some(selected => (allergyBlockedIngredients[selected] || []).some(blocked =>
              ingredientMatchesPreference(name, blocked)
            )) ||
            intolerances.some(selected => (intoleranceBlockedIngredients[selected] || []).some(blocked =>
              ingredientMatchesPreference(name, blocked)
            ))
          );
          if (replacementConflict) {
            return { status: 'blocked', reason: 'replacement_conflicts_with_another_restriction', restriction: allergen, matchedIngredients: matches, conflictingReplacement: replacementConflict, adaptations: [], reviewReasons };
          }
          const hasUnquantifiedReplacement = (rule.replacementIngredients || []).some(item => {
            if (Array.isArray(item)) return item.length < 2 || item[1] == null;
            return !item || item.quantity == null;
          });
          adaptations.push({
            allergen,
            matchedIngredients: matches,
            ...rule,
            reviewRequired: hasUnquantifiedReplacement || rule.reviewRequired === true
          });
          if (hasUnquantifiedReplacement || rule.reviewRequired === true) {
            reviewReasons.push({ type: 'adaptation', reason: 'replacement_quantity_or_method_requires_review', restriction: allergen });
          }
        } else if (tagged) {
          return { status: 'blocked', reason: 'allergen_metadata_conflicts_with_ingredient_list', restriction: allergen, adaptations: [], reviewReasons };
        }
      }
    } catch (error) {
      if (error && error.status === 'blocked') return { ...error, adaptations: [], reviewReasons };
      throw error;
    }

    if (dish.allergenStatus === 'ingredient_list_checked_label_check_required') {
      reviewReasons.push({ type: 'recipe', reason: 'product_labels_or_cross_contact_require_review' });
    }
    if (adaptations.length) {
      return {
        status: 'adapted_review_required',
        adaptations,
        reviewReasons,
        linkedConflicts
      };
    }
    if (reviewReasons.length) {
      return { status: 'review_required', adaptations: [], reviewReasons, linkedConflicts };
    }
    return { status: 'clear', adaptations: [], reviewReasons: [], linkedConflicts };
  }

  function applyAdaptations(dish, assessment) {
    const ingredients = [...(dish.ingredients || [])];
    for (const adaptation of assessment.adaptations || []) {
      for (let index = ingredients.length - 1; index >= 0; index--) {
        const item = ingredients[index];
        const name = Array.isArray(item) ? item[0] : (item && typeof item === 'object' ? item.name || item.ingredient : item);
        if ((adaptation.removeIngredients || []).some(remove => adaptation._matches
          ? adaptation._matches(name, remove)
          : String(name).toLocaleLowerCase('ru') === String(remove).toLocaleLowerCase('ru'))) {
          ingredients.splice(index, 1);
        }
      }
      for (const replacement of adaptation.replacementIngredients || []) {
        const replacementName = Array.isArray(replacement) ? replacement[0] : replacement.name;
        if (replacementName && !ingredients.some(item => {
          const name = Array.isArray(item) ? item[0] : (item && typeof item === 'object' ? item.name || item.ingredient : item);
          return String(name).toLocaleLowerCase('ru') === String(replacementName).toLocaleLowerCase('ru');
        })) ingredients.push(replacement);
      }
    }
    return ingredients;
  }

  function adaptDish(input) {
    const { dish, assessment, ingredientMatchesPreference } = input || {};
    if (!dish || !assessment || assessment.status === 'blocked') return null;
    if (assessment.status === 'clear') return dish;

    const adaptations = (assessment.adaptations || []).map(item => ({
      ...item,
      _matches: ingredientMatchesPreference
    }));
    const ingredients = applyAdaptations(dish, { adaptations });
    const adaptedDish = {
      ...dish,
      ingredients,
      allergenAdaptations: assessment.adaptations || [],
      allergenReviewReasons: assessment.reviewReasons || [],
      allergenAdaptationWarning: 'Это предварительная проверка состава, а не подтверждение медицинской безопасности. Проверьте актуальные этикетки всех продуктов, предупреждения о следах и риск перекрёстного контакта.'
    };

    if (adaptations.length) {
      // Removing/replacing ingredients changes the nutrition estimate. Never reuse
      // the original recipe's calories/macros as if they still described this version.
      [
        'calories', 'caloriesPerServing', 'caloriesPer100g',
        'proteinPerServing', 'fatPerServing', 'carbsPerServing',
        'proteinPer100g', 'fatPer100g', 'carbsPer100g'
      ].forEach(key => { adaptedDish[key] = null; });
      adaptedDish.nutritionStatus = 'adapted_estimate_pending';
      adaptedDish.nutritionNotes = 'Пищевая ценность исходного рецепта не переносится на адаптированную версию. Требуется отдельный пересчёт после уточнения количеств и технологии.';
    }
    return adaptedDish;
  }

  return Object.freeze({
    assessDish,
    adaptDish,
    hasSourceCheckedComposition
  });
});
