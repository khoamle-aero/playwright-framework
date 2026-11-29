import { test, expect } from '../../fixtures/base.fixture';

test.describe('SauceDemo - Cart', () => {
  test('added product shows correct name, price and quantity in cart', async ({ inventoryPage, cartPage }) => {
    const product = 'Sauce Labs Bike Light';
    const price = await inventoryPage.getProductPrice(product); // "$9.99"

    await inventoryPage.addToCart(product);
    await inventoryPage.expectCartCount(1);   // cart icon badge shows 1

    await inventoryPage.openCart();
    await cartPage.expectCartPage();
    await cartPage.expectItemInCart(product, price, 1);
  });

  test('multiple products show correct details in cart', async ({ inventoryPage, cartPage }) => {
    const products = [
      'Sauce Labs Bike Light',
      'Sauce Labs Fleece Jacket',
      'Test.allTheThings() T-Shirt (Red)',
    ];
    const prices: Record<string, string> = {};

    for (const product of products) {
      prices[product] = await inventoryPage.getProductPrice(product);
      await inventoryPage.addToCart(product);
    }

    await inventoryPage.expectCartCount(products.length);   // badge shows 3

    await inventoryPage.openCart();
    await cartPage.expectCartPage();
    await expect(cartPage.cartItems).toHaveCount(products.length);

    for (const product of products) {
      await cartPage.expectItemInCart(product, prices[product]);
    }
  });
});