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
