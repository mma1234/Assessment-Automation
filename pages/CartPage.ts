import { Page, Locator } from '@playwright/test';

export class CartPage {
  readonly page: Page;
  readonly cartItems: Locator;
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;
  readonly cartBadge: Locator;

  constructor(page: Page) {
    this.page                   = page;
    this.cartItems              = page.locator('.cart_item');
    this.checkoutButton         = page.locator('[data-test="checkout"]');
    this.continueShoppingButton = page.locator('[data-test="continue-shopping"]');
    this.cartBadge              = page.locator('.shopping_cart_badge');
  }

  async goto() {
    await this.page.goto('/cart.html');
  }

  /** Returns the Remove button for a specific product in the cart. */
  removeButton(productName: string): Locator {
    return this.page
      .locator('.cart_item')
      .filter({ hasText: productName })
      .locator('button');
  }

  async getItemNames(): Promise<string[]> {
    return this.cartItems.locator('.inventory_item_name').allTextContents();
  }

  async getItemPrice(productName: string): Promise<string> {
    const price = await this.page
      .locator('.cart_item')
      .filter({ hasText: productName })
      .locator('.inventory_item_price')
      .textContent();
    return price?.trim() ?? '';
  }

  async getItemCount(): Promise<number> {
    return this.cartItems.count();
  }

  async clickCheckout() {
    await this.checkoutButton.click();
  }

  async clickContinueShopping() {
    await this.continueShoppingButton.click();
  }
}
