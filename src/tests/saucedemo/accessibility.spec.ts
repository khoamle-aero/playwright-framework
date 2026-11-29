import { test, expect } from '../../fixtures/base.fixture';
import userData from '../../../test-data/login-users.json';
import AxeBuilder from '@axe-core/playwright';

test.describe('SauceDemo - Accessibility', () => {
  test('inventory page matches visual baseline', async ({ page, loginPage }) => {
    await loginPage.login(userData.validUser.username, userData.validUser.password);

    // Captures a snapshot and compares it to a baseline image
    await expect(page).toHaveScreenshot('inventory-page.png', {
      mask: [page.locator('.inventory_item_img')], // Masks dynamic images to avoid false positives
    });
  });

  test('login page meets accessibility standards', async ({ page, loginPage }) => {
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a']) // Scans for WCAG 2.0 Level A rules
      .analyze();

    const violations = accessibilityScanResults.violations.map(v => ({
      id: v.id,
      impact: v.impact,
      description: v.description,
      help: v.help,
    }));

    expect(violations, 'Accessibility violations found!').toEqual([]);
  });
});
