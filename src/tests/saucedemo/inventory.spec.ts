import { test } from '../../fixtures/base.fixture';

test.describe('SauceDemo - Inventory', () => {
  test('user can sort products by price low to high', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('lohi');
    await inventoryPage.expectPricesSortedLowToHigh();
  });

  test('user can sort products by price high to low', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('hilo');
    await inventoryPage.expectPricesSortedHighToLow();
  });

  
});

