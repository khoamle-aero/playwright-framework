import { test } from '../../fixtures/base.fixture';

test.describe('SauceDemo - Checkout', () => {
  test('checkout overview shows correct item total, tax and total', async ({
    inventoryPage, cartPage, checkoutPage, checkoutOverviewPage,
  }) => {
    const products = [
      'Sauce Labs Bike Light',
      'Sauce Labs Fleece Jacket',
      'Test.allTheThings() T-Shirt (Red)',
    ];

    for (const product of products) {
      await inventoryPage.addToCart(product);
    }

    await inventoryPage.openCart();
    await cartPage.checkout();
    await checkoutPage.fillInfoAndContinue('Kev', 'Le', '60601');

    await checkoutOverviewPage.expectOverviewPage();
    await checkoutOverviewPage.expectTotalsCalculatedCorrectly();
  });
});