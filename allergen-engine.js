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

    const originalNames = ingredientNames(dish);
    if (!originalNames.length) return { status: 'blocked', reason: 'missing_ingredient_list', adaptations: [], reviewReasons: [] };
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
    const currentDish = () => ({
      ...dish,
      ingredients: applyAdaptations(dish, {
        adaptations: adaptations.map(item => ({ ...item, _matches: ingredientMatchesPreference }))
      })
    });
    const isRemovalCovered = (name, rule) =>
      Boolean(name) && Array.isArray(rule && rule.removeIngredients) &&
      rule.removeIngredients.some(remove =>
        ingredientMatchesPreference(name, remove) || ingredientMatchesPreference(remove, name)
      );

    function addRuleAdaptation(restriction, rule, matchedNames) {
      const replacementNames = (rule.replacementIngredients || []).map(item =>
        Array.isArray(item) ? item[0] : item && (item.name || item.ingredient)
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
        return {
          status: 'blocked',
          reason: 'replacement_conflicts_with_another_restriction',
          restriction,
          conflictingReplacement: replacementConflict
        };
      }

      const hasUnquantifiedReplacement = (rule.replacementIngredients || []).some(item => {
        if (Array.isArray(item)) return item.length < 2 || item[1] == null;
        return !item || item.quantity == null;
      });
      const existing = adaptations.find(item => item.allergen === restriction);
      if (existing) {
        existing.matchedIngredients = [...new Set([...(existing.matchedIngredients || []), ...matchedNames])];
      } else {
        adaptations.push({
          ...rule,
          allergen: restriction,
          matchedIngredients: [...new Set(matchedNames)],
          reviewRequired: hasUnquantifiedReplacement || rule.reviewRequired === true
        });
      }
      if ((hasUnquantifiedReplacement || rule.reviewRequired === true) &&
          !reviewReasons.some(item => item.type === 'adaptation' && item.restriction === restriction)) {
        reviewReasons.push({
          type: 'adaptation',
          reason: 'replacement_quantity_or_method_requires_review',
          restriction
        });
      }
      return null;
    }

    function resolveLinkedConflicts(restriction, type, allowExplicitAdaptation) {
      let adapted = false;
      const maxAttempts = originalNames.length + 2;
      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        const workingDish = currentDish();
        const conflict = getLinkedConflict(workingDish, restriction, type);
        if (!conflict) return { adapted };
        linkedConflicts.push({ restriction, ...conflict });

        const rule = allowExplicitAdaptation && adaptationRules[dish.id] && adaptationRules[dish.id][restriction];
        if (!rule || !isRemovalCovered(conflict.ingredient, rule)) {
          return {
            adapted,
            blocked: {
              status: 'blocked',
              reason: conflict.reason || 'linked_product_conflict',
              linkedProductConflict: conflict,
              restriction
            }
          };
        }

        const before = ingredientNames(workingDish).join('\\u0000');
        const addError = addRuleAdaptation(restriction, rule, [conflict.ingredient].filter(Boolean));
        if (addError) return { adapted, blocked: addError };
        const afterDish = currentDish();
        const after = ingredientNames(afterDish).join('\\u0000');
        if (before === after) {
          return {
            adapted,
            blocked: {
              status: 'blocked',
              reason: 'linked_product_adaptation_did_not_remove_component',
              linkedProductConflict: conflict,
              restriction
            }
          };
        }
        adapted = true;
      }

      const remaining = getLinkedConflict(currentDish(), restriction, type);
      if (remaining) {
        linkedConflicts.push({ restriction, ...remaining });
        return {
          adapted,
          blocked: {
            status: 'blocked',
            reason: remaining.reason || 'linked_product_conflict',
            linkedProductConflict: remaining,
            restriction
          }
        };
      }
      return { adapted };
    }

    for (const allergen of allergies) {
      const blockedNames = allergyBlockedIngredients[allergen];
      if (!Array.isArray(blockedNames) || !blockedNames.length) {
        return { status: 'blocked', reason: 'unsupported_allergen_type', restriction: allergen, adaptations: [], reviewReasons };
      }

      const initialMatches = originalNames.filter(name =>
        blockedNames.some(blocked => ingredientMatchesPreference(name, blocked))
      );
      const currentNames = ingredientNames(currentDish());
      const matches = currentNames.filter(name =>
        blockedNames.some(blocked => ingredientMatchesPreference(name, blocked))
      );

      if (matches.length) {
        const rule = adaptationRules[dish.id] && adaptationRules[dish.id][allergen];
        if (!rule || !Array.isArray(rule.removeIngredients) ||
            !matches.every(name => isRemovalCovered(name, rule))) {
          return {
            status: 'blocked',
            reason: 'allergen_without_validated_substitution',
            restriction: allergen,
            matchedIngredients: matches,
            adaptations: [],
            reviewReasons
          };
        }
        const addError = addRuleAdaptation(allergen, rule, matches);
        if (addError) return { ...addError, adaptations: [], reviewReasons };
      }

      const linkedResult = resolveLinkedConflicts(allergen, 'allergy', true);
      if (linkedResult.blocked) return { ...linkedResult.blocked, adaptations: [], reviewReasons };

      const finalNames = ingredientNames(currentDish());
      const remainingMatches = finalNames.filter(name =>
        blockedNames.some(blocked => ingredientMatchesPreference(name, blocked))
      );
      if (remainingMatches.length) {
        return {
          status: 'blocked',
          reason: 'allergen_remains_after_adaptation',
          restriction: allergen,
          matchedIngredients: remainingMatches,
          adaptations: [],
          reviewReasons
        };
      }

      const tagged = (dish.allergens || []).includes(allergen) || (dish.allergenCandidates || []).includes(allergen);
      if (tagged && initialMatches.length === 0 && !linkedResult.adapted) {
        return {
          status: 'blocked',
          reason: 'allergen_metadata_conflicts_with_ingredient_list',
          restriction: allergen,
          adaptations: [],
          reviewReasons
        };
      }
    }

    // Intolerances are checked against the final adapted ingredient list.
    // An explicit allergy adaptation may remove a shared trigger; otherwise
    // intolerance matches and unresolved linked products remain blocking.
    for (const intolerance of intolerances) {
      const blockedNames = intoleranceBlockedIngredients[intolerance];
      if (!Array.isArray(blockedNames) || !blockedNames.length) {
        return { status: 'blocked', reason: 'unsupported_intolerance_type', restriction: intolerance, adaptations: [], reviewReasons };
      }
      const finalNames = ingredientNames(currentDish());
      const matches = finalNames.filter(name =>
        blockedNames.some(blocked => ingredientMatchesPreference(name, blocked))
      );
      if (matches.length) {
        return {
          status: 'blocked',
          reason: 'intolerance_ingredient_match',
          restriction: intolerance,
          matchedIngredients: matches,
          adaptations: [],
          reviewReasons
        };
      }
      const linkedResult = resolveLinkedConflicts(intolerance, 'intolerance', false);
      if (linkedResult.blocked) return { ...linkedResult.blocked, adaptations: [], reviewReasons };
    }

    // Re-check every restriction after all adaptations, including any replacement
    // ingredients introduced while processing a later allergy.
    const finalDish = currentDish();
    const finalNames = ingredientNames(finalDish);
    for (const allergen of allergies) {
      const blockedNames = allergyBlockedIngredients[allergen] || [];
      const matches = finalNames.filter(name =>
        blockedNames.some(blocked => ingredientMatchesPreference(name, blocked))
      );
      if (matches.length) {
        return {
          status: 'blocked',
          reason: 'allergen_remains_after_adaptation',
          restriction: allergen,
          matchedIngredients: matches,
          adaptations: [],
          reviewReasons
        };
      }
      const conflict = getLinkedConflict(finalDish, allergen, 'allergy');
      if (conflict) {
        linkedConflicts.push({ restriction: allergen, ...conflict });
        return {
          status: 'blocked',
          reason: conflict.reason || 'linked_product_conflict',
          linkedProductConflict: conflict,
          restriction: allergen,
          adaptations: [],
          reviewReasons
        };
      }
    }
    for (const intolerance of intolerances) {
      const blockedNames = intoleranceBlockedIngredients[intolerance] || [];
      const matches = finalNames.filter(name =>
        blockedNames.some(blocked => ingredientMatchesPreference(name, blocked))
      );
      if (matches.length) {
        return {
          status: 'blocked',
          reason: 'intolerance_ingredient_match',
          restriction: intolerance,
          matchedIngredients: matches,
          adaptations: [],
          reviewReasons
        };
      }
      const conflict = getLinkedConflict(finalDish, intolerance, 'intolerance');
      if (conflict) {
        linkedConflicts.push({ restriction: intolerance, ...conflict });
        return {
          status: 'blocked',
          reason: conflict.reason || 'linked_product_conflict',
          linkedProductConflict: conflict,
          restriction: intolerance,
          adaptations: [],
          reviewReasons
        };
      }
    }

    if (dish.allergenStatus === 'ingredient_list_checked_label_check_required') {
      reviewReasons.push({ type: 'recipe', reason: 'product_labels_or_cross_contact_require_review' });
    }
    if (adaptations.length) {
      return { status: 'adapted_review_required', adaptations, reviewReasons, linkedConflicts };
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
