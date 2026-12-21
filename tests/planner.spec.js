const { test, expect } = require('@playwright/test');

async function generateFamilyMenu(page, { sharedDinner = false } = {}) {
  await page.goto('/');
  await expect(page.locator('#step1')).toBeVisible();

  await page.locator('.store-card').first().click();
  await page.locator('#btnNext').click();

  await expect(page.locator('#step2')).toBeVisible();
  await page.locator('#btnNext').click();

  await expect(page.locator('#step3')).toBeVisible();
  if (sharedDinner) {
    await page.locator('#mealGroupsContainer .meal-option')
      .filter({ hasText: 'Общий ужин для семьи' }).click();
  }
  await page.locator('#btnNext').click();

  await expect(page.locator('#step4')).toBeVisible();
  await page.locator('#btnNext').click();

  await expect(page.locator('#step5')).toBeVisible();
  await page.locator('#btnNext').click();

  await expect(page.locator('#step6')).toBeVisible();
  const dietCards = page.locator('#dietContainer .person-card');
  for (let i = 0; i < await dietCards.count(); i++) {
    await dietCards.nth(i).locator('.diet-card').first().click();
  }
  await page.locator('#btnNext').click();

  await expect(page.locator('#step7')).toBeVisible();
  await page.locator('#btnNext').click();

  await expect(page.locator('#step8')).toBeVisible();
  await page.locator('#btnNext').click();

  await expect(page.locator('#step9')).toBeVisible();
  await page.locator('#btnNext').click();
  await expect(page.locator('#step11')).toBeVisible({ timeout: 8_000 });
}

test('wizard generates a menu and opens the shopping list', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await generateFamilyMenu(page);

  await expect(page.locator('#resultMenu .menu-day').first()).toBeVisible();
  await page.locator('#tabShopping').click();
  await expect(page.locator('#resultShopping')).toBeVisible();
  await expect(page.locator('#resultShopping')).toContainText('Список покупок');
  expect(pageErrors).toEqual([]);
});

test('shared dinner never renders multiple dinner dishes for one day', async ({ page }) => {
  await generateFamilyMenu(page, { sharedDinner: true });

  const days = page.locator('#resultMenu .menu-day');
  await expect(days).toHaveCount(7);

  for (let i = 0; i < await days.count(); i++) {
    const dinnerSlots = await days.nth(i).evaluate(day => {
      const renderedDinnerCards = [...day.querySelectorAll('.menu-dish-card')]
        .filter(card => card.querySelector('.meal-type-pill')?.textContent.trim() === 'Ужин').length;
      const unavailableDinnerSlots = [...day.querySelectorAll('.menu-item-name')]
        .filter(item => /^Ужин:/.test(item.textContent.trim())).length;
      return renderedDinnerCards + unavailableDinnerSlots;
    });
    expect(dinnerSlots, `day index ${i} should contain at most one shared dinner slot`).toBeLessThanOrEqual(1);
  }
});


test('known allergen is surfaced for manual removal without silently rewriting the recipe', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(() => {
    const dish = {
      id: 999,
      name: 'Тестовое блюдо',
      ingredients: [['Арахис', 5, 'г'], ['Огурец', 100, 'г']],
      recipeStatus: 'needs_review',
      ingredientDataStatus: 'candidate_needs_review',
      allergenStatus: 'needs_review',
      allergens: [],
      allergenCandidates: []
    };
    const person = { allergies: ['peanuts'], intolerances: [], dislikedIngredients: [], dietType: '' };
    const assessment = getDishAllergenAssessment(dish, person);
    const prepared = adaptDishForPerson(dish, person);
    return {
      status: assessment.status,
      originalIngredients: dish.ingredients.map(item => item[0]),
      preparedIngredients: prepared.ingredients.map(item => item[0]),
      warningIngredients: prepared.allergenWarnings.flatMap(item => item.matchedIngredients),
      approximateSharePercent: assessment.warnings[0]?.approximateSharePercent
    };
  });

  expect(result.status).toBe('requires_user_action');
  expect(result.preparedIngredients).toContain('Арахис');
  expect(result.preparedIngredients).toEqual(result.originalIngredients);
  expect(result.warningIngredients).toContain('Арахис');
  expect(result.approximateSharePercent).toBeCloseTo(4.8, 1);
});


test('shopping exclusion follows every family member allergy', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(() => {
    toggleAllergy(0, 'peanuts');
    return {
      allergenExcluded: isIngredientExcludedFromShoppingByFamilyAllergy('Арахис'),
      unrelatedIngredientIncluded: !isIngredientExcludedFromShoppingByFamilyAllergy('Огурец')
    };
  });
  expect(result).toEqual({ allergenExcluded: true, unrelatedIngredientIncluded: true });
});


test('lower known allergen share is prioritized over higher share', async ({ page }) => {
  await page.goto('/');
  const scores = await page.evaluate(() => {
    const person = { allergies: ['peanuts'], intolerances: [], dislikedIngredients: [], dietType: '' };
    const makeDish = amount => ({
      ingredients: [['Арахис', amount, 'г'], ['Рис', 100 - amount, 'г']],
      recipeStatus: 'needs_review',
      ingredientDataStatus: 'candidate_needs_review',
      allergenStatus: 'needs_review'
    });
    return [getDishAllergenShareScore(makeDish(5), [person]), getDishAllergenShareScore(makeDish(30), [person])];
  });
  expect(scores[0]).toBeLessThan(scores[1]);
});


test('unverified allergen metadata warns but does not empty the menu pool', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(() => {
    const dish = {
      id: 998,
      name: 'Тестовое блюдо без явно указанного ореха',
      ingredients: [['Рис', 100, 'г'], ['Огурец', 80, 'г']],
      recipeStatus: 'needs_review',
      ingredientDataStatus: 'candidate_needs_review',
      allergenStatus: 'needs_review',
      allergens: [],
      allergenCandidates: [],
      preparationOptions: [{ methods: ['boiling'], equipment: [] }]
    };
    const person = { allergies: ['tree_nuts'], intolerances: [], dislikedIngredients: [], dietType: '' };
    const assessment = getDishAllergenAssessment(dish, person);
    const prepared = adaptDishForPerson(dish, person);
    return {
      status: assessment.status,
      retained: Boolean(prepared),
      reviewRequired: Boolean(prepared?.allergenReviewRequired),
      ingredientNames: prepared?.ingredients.map(item => item[0]) || []
    };
  });
  expect(result.status).toBe('requires_review');
  expect(result.retained).toBe(true);
  expect(result.reviewRequired).toBe(true);
  expect(result.ingredientNames).toContain('Рис');
});


test('allergy-like exclusions use the ordinary disliked ingredient preference flow', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(() => {
    const person = {
      likedIngredients: [],
      dislikedIngredients: ['Орехи'],
      intolerances: [],
      dietType: ''
    };
    const nutDish = { ingredients: [['Миндальная мука', 20, 'г']], tags: [] };
    const plainDish = { ingredients: [['Рис', 100, 'г']], tags: [] };
    return {
      almondMatches: ingredientMatchesPreference('Миндальная мука', 'Орехи'),
      walnutMatches: ingredientMatchesPreference('Грецкие орехи', 'Орехи'),
      sesameDoesNotMatch: !ingredientMatchesPreference('Кунжут', 'Орехи'),
      filteredDishNames: getDishesForPerson([nutDish, plainDish], person).map(dish => dish.ingredients[0][0]),
      allergySectionRemoved: !document.body.innerText.includes('Аллергены') &&
        !document.getElementById('allergyContainer') &&
        typeof toggleAllergy === 'undefined'
    };
  });

  expect(result.almondMatches).toBe(true);
  expect(result.walnutMatches).toBe(true);
  expect(result.sesameDoesNotMatch).toBe(true);
  expect(result.filteredDishNames).toEqual(['Рис']);
  expect(result.allergySectionRemoved).toBe(true);
});

test('legacy allergy selections migrate to disliked ingredients', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(() => {
    state.persons = [{ allergies: ['tree_nuts'], dislikedIngredients: ['Лук'] }];
    state.adultsCount = 1;
    initPersons();
    return {
      dislikes: state.persons[0].dislikedIngredients,
      hasSeparateAllergyState: Object.prototype.hasOwnProperty.call(state.persons[0], 'allergies')
    };
  });
  expect(result.dislikes).toContain('Орехи');
  expect(result.dislikes).toContain('Лук');
  expect(result.hasSeparateAllergyState).toBe(false);
});
