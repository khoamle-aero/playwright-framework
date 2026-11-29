import { test, expect } from '../../fixtures/base.fixture';
import userData from '../../../test-data/login-users.json';

test.describe('SauceDemo - Login', () => {
  test('user can login with valid credentials', async ({ page, loginPage }) => {
    await loginPage.login(userData.validUser.username, userData.validUser.password);

    await expect(page).toHaveURL(/inventory/);
    await expect(page.getByText('Products', { exact: true })).toBeVisible();
  });

  test('user logs in with locked account', async ({ page, loginPage }) => {
    await loginPage.login(userData.lockedUser.username, userData.lockedUser.password);

    await loginPage.lockoutErrorMessage();
    await expect(page).not.toHaveURL(/inventory/);
  });

  test('user logs in with invalid user account', async ({ page, loginPage }) => {
    await loginPage.login(userData.invalidUser.username, userData.invalidUser.password);

    await loginPage.invalidErrorMessage();
    await expect(page).not.toHaveURL(/inventory/);
  });
});