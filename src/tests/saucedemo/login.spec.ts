import { test, expect } from '../../fixtures/base.fixture';
import personas from '../../../test-data/personas.json';
import type { LoginPersona } from '../../types/persona';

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

