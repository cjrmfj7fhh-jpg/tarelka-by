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

test('recipe catalogue keeps merged alias and normalized turkey stew timing', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(() => {
    const meatballSoup = allDishes.find(dish => dish.id === 38);
    const turkeyStew = allDishes.find(dish => dish.id === 114);
    return {
      catalogueCount: allDishes.length,
      catalogueIds: allDishes.map(dish => dish.id),
      duplicate108Removed: !allDishes.some(dish => dish.id === 108),
      mergedTitlePreserved: meatballSoup?.searchAliases?.includes('Суп с куриными фрикадельками и овощами') ?? false,
      turkeyStewTotalMinutes: turkeyStew?.timeMinutes,
      turkeyStewActiveMinutes: turkeyStew?.activeTimeMinutes
    };
  });

  expect(result.catalogueCount, JSON.stringify(result)).toBe(125);
  expect(result.duplicate108Removed).toBe(true);
  expect(result.mergedTitlePreserved).toBe(true);
  expect(result.turkeyStewTotalMinutes).toBe(60);
  expect(result.turkeyStewActiveMinutes).toBe(15);
});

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
      dryRiceMatches: ingredientMatchesPreference('Рис белый сухой', 'Рис'),
      sesameDoesNotMatch: !ingredientMatchesPreference('Кунжут', 'Орехи'),
      filteredDishNames: getDishesForPerson([nutDish, plainDish], person).map(dish => dish.ingredients[0][0]),
      allergySectionRemoved: !document.body.innerText.includes('Аллергены') &&
        !document.getElementById('allergyContainer') &&
        typeof toggleAllergy === 'undefined'
    };
  });

  expect(result.almondMatches).toBe(true);
  expect(result.walnutMatches).toBe(true);
  expect(result.dryRiceMatches).toBe(true);
  expect(result.sesameDoesNotMatch).toBe(true);
  expect(result.filteredDishNames).toEqual(['Рис']);
  expect(result.allergySectionRemoved).toBe(true);
});

test('known allergens in linked packaged products match ordinary disliked ingredients', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(() => {
    const seasoningDish = {
      id: 111,
      ingredients: [['MAGGI® Приправа универсальная Букет приправ', 10, 'г']],
      tags: []
    };
    const person = {
      likedIngredients: [],
      dislikedIngredients: ['Сельдерей', 'Глютен'],
      intolerances: [],
      dietType: ''
    };
    return {
      matches: getDishPreferenceMatches(seasoningDish, person.dislikedIngredients),
      excluded: getDishesForPerson([seasoningDish], person).length === 0,
      ordinaryFlowOnly: !('allergies' in person)
    };
  });

  expect(result.matches).toEqual(['Сельдерей', 'Глютен']);
  expect(result.excluded).toBe(true);
  expect(result.ordinaryFlowOnly).toBe(true);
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


test('shared and individual meal candidates respect each participant preference scope', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(() => {
    const first = {
      id: 1, name: 'Первый', dietType: '',
      likedIngredients: ['Курица'], dislikedIngredients: ['Орехи'], intolerances: []
    };
    const second = {
      id: 2, name: 'Второй', dietType: '',
      likedIngredients: ['Орехи'], dislikedIngredients: ['Рыба'], intolerances: []
    };
    const nutDish = { id: 'nuts', ingredients: [['Миндальная мука', 20, 'г']], tags: [] };
    const fishDish = { id: 'fish', ingredients: [['Филе рыбы', 100, 'г']], tags: [] };
    const plainDish = { id: 'plain', ingredients: [['Рис', 100, 'г']], tags: [] };
    state.persons = [first, second];
    return {
      shared: getFamilyCompatibleDishes([nutDish, fishDish, plainDish]).map(dish => dish.id),
      firstPersonal: getDishesForPerson([nutDish, fishDish, plainDish], first).map(dish => dish.id),
      secondPersonal: getDishesForPerson([nutDish, fishDish, plainDish], second).map(dish => dish.id),
      oldCrossPreferenceGuardRemoved: !generatePlan.toString().includes('hasCrossPersonPreferenceConflict')
    };
  });

  expect(result.shared).toEqual(['plain']);
  expect(result.firstPersonal).toEqual(['fish', 'plain']);
  expect(result.secondPersonal).toEqual(['nuts', 'plain']);
  expect(result.oldCrossPreferenceGuardRemoved).toBe(true);
});

test('menu preference explanation no longer mentions the removed allergen engine', async ({ page }) => {
  await generateFamilyMenu(page);
  await page.evaluate(() => {
    state.persons[0].dislikedIngredients = ['Орехи'];
    generatePlan();
  });
  await expect(page.locator('#resultMenu')).not.toContainText('Известный аллерген');
  await expect(page.locator('#resultMenu')).toContainText('исключённые продукты');
});


test('shopping list is built from the shared dishes that passed every participant exclusion', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(() => {
    const originalDishes = [...allDishes];
    allDishes.splice(0, allDishes.length,
      {
        id: 'nut-dinner', name: 'Ужин с миндальной мукой', type: 'dinner', tags: [],
        ingredients: [['Миндальная мука', 20, 'г'], ['Курица', 200, 'г']],
        servings: 1, caloriesPerServing: 450, servingWeightGrams: 220,
        preparationOptions: [{ equipment: ['stove'], methods: ['frying'] }]
      },
      {
        id: 'plain-dinner', name: 'Курица с рисом', type: 'dinner', tags: [],
        ingredients: [['Рис', 100, 'г'], ['Курица', 200, 'г']],
        servings: 1, caloriesPerServing: 420, servingWeightGrams: 300,
        preparationOptions: [{ equipment: ['stove'], methods: ['frying'] }]
      }
    );
    state.persons = [{
      id: 1, name: 'Участник', dietType: '', breakfastMode: 'skip', lunchMode: 'away',
      likedIngredients: [], dislikedIngredients: ['Орехи'], intolerances: [], mode: 'know', calories: ''
    }];
    state.meals = ['family-dinner'];
    state.equipment = ['stove'];
    state.cookingMethods = [];
    generatePlan();
    const menuText = document.getElementById('resultMenu').innerText;
    const shoppingText = document.getElementById('resultShopping').innerText;
    allDishes.splice(0, allDishes.length, ...originalDishes);
    return { menuText, shoppingText };
  });

  expect(result.menuText).toContain('Курица с рисом');
  expect(result.menuText).not.toContain('Ужин с миндальной мукой');
  expect(result.shoppingText).toContain('Рис');
  expect(result.shoppingText).not.toContain('Миндальная мука');
});


test('soup recipes preserve dry rice and canned bean purchasing states', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(() => {
    const mushroomSoup = allDishes.find(dish => dish.id === 44);
    const turkeyMeatballSoup = allDishes.find(dish => dish.id === 47);
    const minestrone = allDishes.find(dish => dish.id === 48);
    return {
      mushroomServings: mushroomSoup?.servings,
      mushroomSource: mushroomSoup?.source,
      turkeyRice: turkeyMeatballSoup?.ingredients.find(([name]) => name.includes('Рис')),
      turkeyMethodMentionsParboil: turkeyMeatballSoup?.preparationNotes?.includes('полуготовности'),
      minestroneBeans: minestrone?.ingredients.find(([name]) => name.includes('Фасоль белая')),
      minestroneMethodMentionsRinse: minestrone?.preparationNotes?.includes('промыть'),
      minestroneVegetarian: minestrone?.tags?.includes('vegetarian'),
      reviewStatesPreserved: [mushroomSoup, turkeyMeatballSoup, minestrone]
        .every(dish => dish?.recipeStatus === 'needs_review' && dish?.nutritionStatus === 'estimated')
    };
  });

  expect(result.mushroomServings).toBe(5);
  expect(result.mushroomSource).toBe('https://calorizator.ru/recipes/15046');
  expect(result.turkeyRice).toEqual(['Рис сухой', 50, 'г']);
  expect(result.turkeyMethodMentionsParboil).toBe(true);
  expect(result.minestroneBeans).toEqual(['Фасоль белая консервированная', 200, 'г']);
  expect(result.minestroneMethodMentionsRinse).toBe(true);
  expect(result.minestroneVegetarian).toBe(false);
  expect(result.reviewStatesPreserved).toBe(true);
});

test('broccoli soup recipe keeps source-grounded quantities and hides inconsistent macros', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(() => {
    const dish = allDishes.find(item => item.id === 43);
    return {
      source: dish?.source,
      servings: dish?.servings,
      timeMinutes: dish?.timeMinutes,
      ingredients: dish?.ingredients,
      equipment: dish?.equipmentCandidates,
      caloriesPerServing: dish?.caloriesPerServing,
      proteinPerServing: dish?.proteinPerServing,
      nutritionNotes: dish?.nutritionNotes
    };
  });

  expect(result.source).toBe('https://teloved.com/recept/sup-pyure-iz-brokkoli/');
  expect(result.servings).toBe(5);
  expect(result.timeMinutes).toBe(35);
  expect(result.ingredients).toContainEqual(['Брокколи', 600, 'г']);
  expect(result.ingredients).toContainEqual(['Сливки 10%', 150, 'г']);
  expect(result.equipment).toEqual(['stove', 'blender']);
  expect(result.caloriesPerServing).toBe(154);
  expect(result.proteinPerServing).toBeNull();
  expect(result.nutritionNotes).toContain('не согласуются');
});

test('cod fish soup preserves source-grounded ingredient quantities and nutrition estimate', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(() => {
    const dish = allDishes.find(item => item.id === 45);
    return {
      source: dish?.source,
      servings: dish?.servings,
      timeMinutes: dish?.timeMinutes,
      ingredients: dish?.ingredients,
      caloriesPer100g: dish?.caloriesPer100g,
      proteinPer100g: dish?.proteinPer100g,
      equipment: dish?.equipmentCandidates
    };
  });

  expect(result.source).toBe('https://calorizator.ru/recipe/10198');
  expect(result.servings).toBe(12);
  expect(result.timeMinutes).toBe(30);
  expect(result.ingredients).toContainEqual(['Филе трески', 1000, 'г']);
  expect(result.ingredients).toContainEqual(['Корень петрушки', 20, 'г']);
  expect(result.caloriesPer100g).toBe(31.4);
  expect(result.proteinPer100g).toBe(5.2);
  expect(result.equipment).toEqual(['stove']);
});

test('source-grounded soup recipes keep exact portions and nutrition caveats', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(() => {
    const cauliflower = allDishes.find(dish => dish.id === 49);
    const shchi = allDishes.find(dish => dish.id === 51);
    const uncertain = [50, 52, 53, 54].map(id => allDishes.find(dish => dish.id === id));
    const turkey = allDishes.find(dish => dish.id === 55);
    return {
      cauliflower: {
        name: cauliflower?.name,
        source: cauliflower?.source,
        servings: cauliflower?.servings,
        timeMinutes: cauliflower?.timeMinutes,
        caloriesPerServing: cauliflower?.caloriesPerServing,
        ingredients: cauliflower?.ingredients
      },
      shchi: {
        source: shchi?.source,
        servings: shchi?.servings,
        timeMinutes: shchi?.timeMinutes,
        activeTimeMinutes: shchi?.activeTimeMinutes,
        caloriesPerServing: shchi?.caloriesPerServing,
        servingWeightGrams: shchi?.servingWeightGrams,
        ingredients: shchi?.ingredients
      },
      uncertainNutrition: uncertain.map(dish => ({
        id: dish?.id,
        caloriesPerServing: dish?.caloriesPerServing,
        caloriesPer100g: dish?.caloriesPer100g,
        proteinPerServing: dish?.proteinPerServing
      })),
      turkey: {
        source: turkey?.source,
        servings: turkey?.servings,
        timeMinutes: turkey?.timeMinutes,
        caloriesPer100g: turkey?.caloriesPer100g,
        proteinPer100g: turkey?.proteinPer100g,
        servingWeightGrams: turkey?.servingWeightGrams
      }
    };
  });

  expect(result.cauliflower.name).toBe('Сливочный суп с цветной капустой');
  expect(result.cauliflower.source).toBe('https://daily-menu.ru/dailymenu/recipes/view/153865');
  expect(result.cauliflower.servings).toBe(8);
  expect(result.cauliflower.timeMinutes).toBe(35);
  expect(result.cauliflower.caloriesPerServing).toBe(138);
  expect(result.cauliflower.ingredients).toContainEqual(['Капуста цветная', 500, 'г']);

  expect(result.shchi.source).toBe('https://t-j.ru/classic-schi/');
  expect(result.shchi.servings).toBe(6);
  expect(result.shchi.timeMinutes).toBe(120);
  expect(result.shchi.activeTimeMinutes).toBe(30);
  expect(result.shchi.caloriesPerServing).toBe(302);
  expect(result.shchi.servingWeightGrams).toBeNull();
  expect(result.shchi.ingredients).toContainEqual(['Говядина', 500, 'г']);

  expect(result.uncertainNutrition.every(item =>
    item.caloriesPerServing === null &&
    item.caloriesPer100g === null &&
    item.proteinPerServing === null
  )).toBe(true);

  expect(result.turkey.source).toBe('https://m.povar.ru/recipes/sup_iz_indeiki_s_vermisheliu-74086.html');
  expect(result.turkey.servings).toBe(4);
  expect(result.turkey.timeMinutes).toBe(90);
  expect(result.turkey.caloriesPer100g).toBe(159);
  expect(result.turkey.proteinPer100g).toBe(9);
  expect(result.turkey.servingWeightGrams).toBeNull();
});
