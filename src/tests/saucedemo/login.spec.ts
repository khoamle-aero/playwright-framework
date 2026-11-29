import { test, expect } from '../../fixtures/base.fixture';
import userData from '../../../test-data/login-users.json';
import personas from '../../../test-data/personas.json';
import type { LoginPersona } from '../../pages/sauceDemo/personas';

const loginPersonas = personas.login as LoginPersona[];

test.describe('SauceDemo - Login personas', () => {
  for (const user of loginPersonas.filter(p => p.expected === 'success')) {
    test(`${user.persona} can log in`, async ({ page, loginPage }) => {
      if (user.slow) test.slow(); // triples the timeout for the glitchy user

      await loginPage.login(user.username, user.password);
      await expect(page).toHaveURL(/inventory/);
    });
  }

  for (const user of loginPersonas.filter(p => p.expected === 'locked')) {
    test(`${user.persona} sees lockout error`, async ({ page, loginPage }) => {
      await loginPage.login(user.username, user.password);
      await loginPage.lockoutErrorMessage();
      await expect(page).not.toHaveURL(/inventory/);
    });
  }

  for (const user of loginPersonas.filter(p => p.expected === 'invalid')) {
    test(`${user.persona} sees invalid credentials error`, async ({ page, loginPage }) => {
      await loginPage.login(user.username, user.password);
      await loginPage.invalidErrorMessage();
      await expect(page).not.toHaveURL(/inventory/);
    });
  }
});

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

