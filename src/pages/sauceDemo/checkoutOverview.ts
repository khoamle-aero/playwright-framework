import { type Locator, type Page, expect } from '@playwright/test';

export class CheckoutOverviewPage {
  readonly page: Page;
  readonly itemPrices: Locator;
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.itemPrices = page.locator('[data-test="inventory-item-price"]');
    this.subtotalLabel = page.locator('[data-test="subtotal-label"]');
    this.taxLabel = page.locator('[data-test="tax-label"]');
    this.totalLabel = page.locator('[data-test="total-label"]');
    this.finishButton = page.locator('[data-test="finish"]');
  }

  async expectOverviewPage(): Promise<void> {
    await expect(this.page).toHaveURL(/checkout-step-two/);
    await expect(this.totalLabel).toBeVisible();
  }

  // "$9.99" or "Tax: $6.08" → 999 / 608 (cents, to avoid decimal rounding errors)
  private toCents(text: string | null): number {
    const match = text?.match(/\$(\d+\.\d{2})/);
    if (!match) throw new Error(`No price found in "${text}"`);
    return Math.round(parseFloat(match[1]) * 100);
  }

  private formatDollars(cents: number): string {
    return `$${(cents / 100).toFixed(2)}`;
  }

  async expectTotalsCalculatedCorrectly(taxRate = 0.08): Promise<void> {
    const priceTexts = await this.itemPrices.allTextContents();
    const expectedSubtotal = priceTexts.reduce((sum, text) => sum + this.toCents(text), 0);
    const expectedTax = Math.round(expectedSubtotal * taxRate);
    const expectedTotal = expectedSubtotal + expectedTax;

    await expect.soft(this.subtotalLabel).toHaveText(`Item total: ${this.formatDollars(expectedSubtotal)}`);
    await expect.soft(this.taxLabel).toHaveText(`Tax: ${this.formatDollars(expectedTax)}`);
    await expect.soft(this.totalLabel).toHaveText(`Total: ${this.formatDollars(expectedTotal)}`);
  }
  
  async finish(): Promise<void> {
    await this.finishButton.click();
  }

  async expectOrderComplete(): Promise<void> {
    await expect(this.page).toHaveURL(/checkout-complete/);
    await expect(this.page.locator('[data-test="complete-header"]')).toHaveText('Thank you for your order!');
 }
}