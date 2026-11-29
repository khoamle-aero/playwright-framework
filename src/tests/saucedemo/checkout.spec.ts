import { test } from '../../fixtures/base.fixture';
import { InventoryPage } from '../../pages/sauceDemo/InventoryPage';
import personas from '../../../test-data/personas.json';
import type { CheckoutPersona } from '../../types/persona';

const checkoutPersonas = personas.checkout as CheckoutPersona[];

// Product mix whose total adds up cleanly, so persona tests check the checkout flow
const products = ['Sauce Labs Bike Light', 'Sauce Labs Fleece Jacket', 'Test.allTheThings() T-Shirt (Red)'];

test.describe('SauceDemo - Checkout personas', () => {
  for (const user of checkoutPersonas) {
    test(`${user.persona} can complete checkout with correct totals`, async ({
      page, loginPage, cartPage, checkoutPage, checkoutOverviewPage,
    }) => {
      if (user.slow) test.slow();
      test.fail(!!user.knownIssue, user.knownIssue); // expected to fail because of a known bug

      await loginPage.login(user.username, user.password);

      const inventoryPage = new InventoryPage(page);
      await inventoryPage.expectInventoryPage();
      for (const product of products) {
        await inventoryPage.addToCart(product);
      }

      await inventoryPage.openCart();
      await cartPage.checkout();
      await checkoutPage.fillInfoAndContinue('Kev', 'Le', '60601');

      await checkoutOverviewPage.expectOverviewPage();
      await checkoutOverviewPage.expectTotalsCalculatedCorrectly();
      await checkoutOverviewPage.finish();
      await checkoutOverviewPage.expectOrderComplete();
    });
  }
});

test.describe('SauceDemo - Checkout known defects', () => {
  test('subtotal is rounded to 2 decimals for Bike Light + Fleece Jacket', async ({
    inventoryPage, cartPage, checkoutPage, checkoutOverviewPage,
  }) => {
    test.fail(true, 'BUG: subtotal shows $59.980000000000004 instead of $59.98 (floating-point sum not rounded)');

    for (const product of ['Sauce Labs Bike Light', 'Sauce Labs Fleece Jacket']) {
      await inventoryPage.addToCart(product);
    }

    await inventoryPage.openCart();
    await cartPage.checkout();
    await checkoutPage.fillInfoAndContinue('Kev', 'Le', '60601');

    await checkoutOverviewPage.expectOverviewPage();
    await checkoutOverviewPage.expectTotalsCalculatedCorrectly();
  });
});