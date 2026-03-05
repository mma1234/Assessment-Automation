/**
 * Checkout Test Suite — SauceDemo (saucedemo.com)
 *
 * Covers: TC_CHECKOUT_001 → TC_CHECKOUT_008
 */

import { test, expect } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { loginAsStandardUser, addProductToCart } from '../utils/helpers';

const BACKPACK   = 'Sauce Labs Backpack';    // $29.99
const BIKE_LIGHT = 'Sauce Labs Bike Light';  // $9.99

/** Shared helper: login → add product → open cart → click Checkout to reach Step 1. */
async function reachCheckoutStepOne(page: import('@playwright/test').Page, product = BACKPACK) {
  await loginAsStandardUser(page);
  await addProductToCart(page, product);
  const inventoryPage = new InventoryPage(page);
  await inventoryPage.openCart();
  const cartPage = new CartPage(page);
  await cartPage.clickCheckout();
  await page.waitForURL(/checkout-step-one\.html/);
}

// ─── VALID CHECKOUT ───────────────────────────────────────────────────────────

test.describe('Checkout — Valid Scenarios', () => {
  test('TC_CHECKOUT_001 | Successful checkout with valid information shows confirmation', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);

    await reachCheckoutStepOne(page);
    await checkoutPage.fillInformation('John', 'Doe', '12345');
    await checkoutPage.clickContinue();

    await page.waitForURL(/checkout-step-two\.html/);
    await checkoutPage.clickFinish();

    await page.waitForURL(/checkout-complete\.html/);
    await expect(checkoutPage.confirmationHeader).toHaveText('Thank you for your order!');

    // Cart badge must be cleared
    await expect(page.locator('.shopping_cart_badge')).not.toBeVisible();
  });

  test('TC_CHECKOUT_005 | Order totals on Overview — Item total, Tax, and Grand Total are correct', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);

    await loginAsStandardUser(page);
    await addProductToCart(page, BACKPACK);
    await addProductToCart(page, BIKE_LIGHT);

    const inventoryPage = new InventoryPage(page);
    await inventoryPage.openCart();
    const cartPage = new CartPage(page);
    await cartPage.clickCheckout();

    await checkoutPage.fillInformation('John', 'Doe', '12345');
    await checkoutPage.clickContinue();
    await page.waitForURL(/checkout-step-two\.html/);

    const itemTotal  = await checkoutPage.parseSummaryAmount(checkoutPage.itemTotal);
    const tax        = await checkoutPage.parseSummaryAmount(checkoutPage.taxAmount);
    const grandTotal = await checkoutPage.parseSummaryAmount(checkoutPage.totalAmount);

    expect(itemTotal).toBeCloseTo(39.98, 2);
    expect(tax).toBeGreaterThan(0);
    expect(grandTotal).toBeCloseTo(itemTotal + tax, 2);
  });

  test('TC_CHECKOUT_008 | Cart is empty after completing checkout', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);

    await reachCheckoutStepOne(page);
    await checkoutPage.fillInformation('John', 'Doe', '12345');
    await checkoutPage.clickContinue();
    await page.waitForURL(/checkout-step-two\.html/);
    await checkoutPage.clickFinish();
    await page.waitForURL(/checkout-complete\.html/);

    await checkoutPage.backHomeButton.click();
    await page.waitForURL(/inventory\.html/);

    await expect(page.locator('.shopping_cart_badge')).not.toBeVisible();
  });
});

// ─── INVALID / NEGATIVE CHECKOUT ─────────────────────────────────────────────

test.describe('Checkout — Invalid / Negative Scenarios', () => {
  test('TC_CHECKOUT_002 | Empty First Name — shows required field error, stays on Step 1', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);

    await reachCheckoutStepOne(page);
    await checkoutPage.fillInformation('', 'Doe', '12345');
    await checkoutPage.clickContinue();

    await expect(checkoutPage.errorMessage).toBeVisible();
    await expect(checkoutPage.errorMessage).toContainText('First Name is required');
    await expect(page).toHaveURL(/checkout-step-one\.html/);
  });

  test('TC_CHECKOUT_003 | Empty Last Name — shows required field error, stays on Step 1', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);

    await reachCheckoutStepOne(page);
    await checkoutPage.fillInformation('John', '', '12345');
    await checkoutPage.clickContinue();

    await expect(checkoutPage.errorMessage).toBeVisible();
    await expect(checkoutPage.errorMessage).toContainText('Last Name is required');
    await expect(page).toHaveURL(/checkout-step-one\.html/);
  });

  test('TC_CHECKOUT_004 | Empty Postal Code — shows required field error, stays on Step 1', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);

    await reachCheckoutStepOne(page);
    await checkoutPage.fillInformation('John', 'Doe', '');
    await checkoutPage.clickContinue();

    await expect(checkoutPage.errorMessage).toBeVisible();
    await expect(checkoutPage.errorMessage).toContainText('Postal Code is required');
    await expect(page).toHaveURL(/checkout-step-one\.html/);
  });

  test('TC_CHECKOUT_006 | Cancel on Step 1 — redirects back to Cart with items intact', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);
    const cartPage = new CartPage(page);

    await reachCheckoutStepOne(page);
    await checkoutPage.cancelButtonStepOne.click();

    await expect(page).toHaveURL(/cart\.html/);

    const itemCount = await cartPage.getItemCount();
    expect(itemCount).toBeGreaterThan(0);
  });

  test('TC_CHECKOUT_007 | Cancel on Overview page — redirects to Inventory with cart unchanged', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);
    const inventoryPage = new InventoryPage(page);

    await reachCheckoutStepOne(page);
    await checkoutPage.fillInformation('John', 'Doe', '12345');
    await checkoutPage.clickContinue();
    await page.waitForURL(/checkout-step-two\.html/);

    await checkoutPage.cancelButtonOverview.click();

    await expect(page).toHaveURL(/inventory\.html/);
    // Cart badge should still reflect the item added before checkout
    await expect(inventoryPage.cartBadge).toHaveText('1');
  });
});
