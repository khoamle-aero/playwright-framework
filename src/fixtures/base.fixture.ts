import { test as base, Page } from '@playwright/test';
import { LoginPage } from '../pages/sauceDemo/LoginPage';
import { InventoryPage } from '../pages/sauceDemo/InventoryPage';
import { CartPage } from '../pages/sauceDemo/CartPage';
import { CheckoutPage } from '../pages/sauceDemo/checkOutPage';
import { CheckoutOverviewPage } from '../pages/sauceDemo/checkoutOverview';
import userData from '../../test-data/login-users.json';

type SauceDemoFixtures  = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  checkoutOverviewPage: CheckoutOverviewPage;
};

export const test = base.extend<SauceDemoFixtures >({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.expectLoginPage();
    await use(loginPage);
  },

  inventoryPage: async ({ page, loginPage }, use) => {
    await loginPage.login(userData.validUser.username, userData.validUser.password);
    const inventoryPage = new InventoryPage(page);
    await inventoryPage.expectInventoryPage();
    await use(inventoryPage);
  },

  cartPage: async ({ page }, use) => {
  await use(new CartPage(page));
  },

  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
  
  checkoutOverviewPage: async ({ page }, use) => {
    await use(new CheckoutOverviewPage(page));
  }
});

export { expect } from '@playwright/test';
