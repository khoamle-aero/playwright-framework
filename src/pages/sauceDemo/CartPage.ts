import { type Locator, type Page, expect } from '@playwright/test';

export class CartPage {
  readonly page: Page;
  readonly title: Locator;
  readonly cartItems: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.locator('[data-test="title"]');
    this.cartItems = page.locator('[data-test="inventory-item"]');
    this.checkoutButton = page.locator('[data-test="checkout"]');
  }

  async expectCartPage(): Promise<void> {
    await expect(this.page).toHaveURL(/cart/);
    await expect(this.title).toHaveText('Your Cart');
  }

  cartItem(name: string): Locator {
    return this.cartItems.filter({ has: this.page.getByText(name, { exact: true }) });
  }

  async expectItemInCart(name: string, price: string, quantity = 1): Promise<void> {
    const item = this.cartItem(name);

    await expect(item).toBeVisible();
    await expect(item.locator('[data-test="inventory-item-name"]')).toHaveText(name);
    await expect(item.locator('[data-test="inventory-item-price"]')).toHaveText(price);
    await expect(item.locator('[data-test="item-quantity"]')).toHaveText(String(quantity));
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }
}