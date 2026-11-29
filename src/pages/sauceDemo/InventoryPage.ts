import { type Locator, type Page, expect } from '@playwright/test';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

export class InventoryPage {
  readonly page: Page;
  readonly title: Locator;
  readonly sortDropdown: Locator;
  readonly activeSortOption: Locator;
  readonly itemPrices: Locator;
  readonly itemNames: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByText('Products', { exact: true });
    this.sortDropdown = page.locator('[data-test="product-sort-container"]');
    this.activeSortOption = page.locator('[data-test="active-option"]');
    this.itemPrices = page.locator('[data-test="inventory-item-price"]');
    this.itemNames = page.locator('[data-test="inventory-item-name"]');
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    this.cartLink = page.locator('[data-test="shopping-cart-link"]');
  }

  async expectInventoryPage(): Promise<void> {
    await expect(this.page).toHaveURL(/inventory/);
    await expect(this.title).toBeVisible();
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortDropdown.selectOption(option);
  }

  async getPrices(): Promise<number[]> {
    await expect(this.itemPrices.first()).toBeVisible();
    const priceTexts = await this.itemPrices.allTextContents(); // e.g. ["$7.99", "$9.99", ...]
    return priceTexts.map(text => parseFloat(text.replace('$', '')));
  }

  async expectPricesSortedLowToHigh(): Promise<void> {
    await expect(this.activeSortOption).toHaveText('Price (low to high)');

    const prices = await this.getPrices();
    const sorted = [...prices].sort((a, b) => a - b);
    expect(prices, 'Prices should be sorted low to high').toEqual(sorted);
  }

  async expectPricesSortedHighToLow(): Promise<void> {
    await expect(this.activeSortOption).toHaveText('Price (high to low)');

    const prices = await this.getPrices();
    const sorted = [...prices].sort((a, b) => b - a);
    expect(prices, 'Prices should be sorted high to low').toEqual(sorted);
  }
  productCard(name: string): Locator {
    return this.page
      .locator('[data-test="inventory-item"]')
      .filter({ has: this.page.getByText(name, { exact: true }) });
  }

  async getProductPrice(name: string): Promise<string> {
    const price = await this.productCard(name).locator('[data-test="inventory-item-price"]').textContent();
    return price?.trim() ?? '';
  }

  async addToCart(name: string): Promise<void> {
    await this.productCard(name).getByRole('button', { name: 'Add to cart' }).click();
  }

  async expectCartCount(count: number): Promise<void> {
    await expect(this.cartBadge).toHaveText(String(count));
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}