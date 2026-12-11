import { test, expect } from '@playwright/test';

test.describe('journey', () => {
  test('loads loader and quick page works', async ({ page }) => {
    await page.goto('/');
    // loader should appear on desktop
    await expect(page.getByText(/Board the Train/i)).toBeVisible({ timeout: 15000 });
    await page.getByText('Skip the journey').click();
    await expect(page).toHaveURL(/\/quick/);
    await expect(page.getByRole('heading', { name: /Ayushi/i })).toBeVisible();
  });

  test('quick page has all sections', async ({ page }) => {
    await page.goto('/quick');
    for (const id of ['home', 'about', 'skills', 'experience', 'projects', 'memories', 'contact']) {
      await expect(page.locator(`#${id}`)).toBeAttached();
    }
  });
});
