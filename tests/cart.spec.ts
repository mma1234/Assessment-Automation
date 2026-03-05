/**
 * Cart Test Suite — SauceDemo (saucedemo.com)
 *
 * Covers:
 *   Add to Cart  — TC_CART_ADD_001 → TC_CART_ADD_005
 *   Remove Items — TC_CART_REM_001 → TC_CART_REM_004
 */

import { test, expect } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { loginAsStandardUser, addProductToCart } from '../utils/helpers';

const BACKPACK    = 'Sauce Labs Backpack';
const BIKE_LIGHT  = 'Sauce Labs Bike Light';
const BOLT_TSHIRT = 'Sauce Labs Bolt T-Shirt';
const JACKET      = 'Sauce Labs Fleece Jacket';

// ─── ADD TO CART ─────────────────────────────────────────────────────────────

test.describe('Cart — Adding Products', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsStandardUser(page);
  });

  test('TC_CART_ADD_001 | Add a single product — badge increments to 1 and button changes to Remove', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const addButton = inventoryPage.addToCartButton(BACKPACK);

    await addButton.click();

    await expect(inventoryPage.cartBadge).toHaveText('1');
    await expect(addButton).toHaveText('Remove');
  });

  test('TC_CART_ADD_002 | Add three products — badge shows 3 and all buttons change to Remove', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await inventoryPage.addToCartButton(BACKPACK).click();
    await inventoryPage.addToCartButton(BIKE_LIGHT).click();
    await inventoryPage.addToCartButton(BOLT_TSHIRT).click();

    await expect(inventoryPage.cartBadge).toHaveText('3');
    await expect(inventoryPage.addToCartButton(BACKPACK)).toHaveText('Remove');
    await expect(inventoryPage.addToCartButton(BIKE_LIGHT)).toHaveText('Remove');
    await expect(inventoryPage.addToCartButton(BOLT_TSHIRT)).toHaveText('Remove');
  });

  test('TC_CART_ADD_003 | Add product from Product Detail page — badge increments and button changes', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await inventoryPage.productLink(JACKET).click();
    await page.waitForURL(/inventory-item\.html/);

    const detailAddButton = page.locator('button', { hasText: 'Add to cart' });
    await detailAddButton.click();

    await expect(inventoryPage.cartBadge).toHaveText('1');
    await expect(page.locator('button', { hasText: 'Remove' })).toBeVisible();

    // User remains on the detail page
    await expect(page).toHaveURL(/inventory-item\.html/);
  });

  test('TC_CART_ADD_004 | Cart page shows correct name, quantity, and price after adding Backpack', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);

    await addProductToCart(page, BACKPACK);
    await inventoryPage.openCart();

    const itemNames = await cartPage.getItemNames();
    expect(itemNames).toContain(BACKPACK);

    const price = await cartPage.getItemPrice(BACKPACK);
    expect(price).toBe('$29.99');

    // Quantity label
    await expect(
      page.locator('.cart_item').filter({ hasText: BACKPACK }).locator('.cart_quantity')
    ).toHaveText('1');
  });

  test('TC_CART_ADD_005 | Cart persists after clicking Continue Shopping', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);

    await addProductToCart(page, BACKPACK);
    await inventoryPage.openCart();
    await cartPage.clickContinueShopping();

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.cartBadge).toHaveText('1');
  });
});

// ─── REMOVE FROM CART ────────────────────────────────────────────────────────

test.describe('Cart — Removing Products', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsStandardUser(page);
  });

  test('TC_CART_REM_001 | Remove product via Inventory page — badge decrements and button reverts', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    await addProductToCart(page, BACKPACK);
    await expect(inventoryPage.cartBadge).toHaveText('1');

    // Button now reads "Remove" — click it
    await inventoryPage.addToCartButton(BACKPACK).click();

    await expect(inventoryPage.cartBadge).not.toBeVisible();
    await expect(inventoryPage.addToCartButton(BACKPACK)).toHaveText('Add to cart');
  });

  test('TC_CART_REM_002 | Remove product via Cart page — product disappears and badge decrements', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);

    await addProductToCart(page, BACKPACK);
    await inventoryPage.openCart();

    await cartPage.removeButton(BACKPACK).click();

    const itemNames = await cartPage.getItemNames();
    expect(itemNames).not.toContain(BACKPACK);
    await expect(inventoryPage.cartBadge).not.toBeVisible();
  });

  test('TC_CART_REM_003 | Remove all products — cart is empty and badge disappears', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);

    await addProductToCart(page, BACKPACK);
    await addProductToCart(page, BIKE_LIGHT);
    await addProductToCart(page, BOLT_TSHIRT);
    await inventoryPage.openCart();

    await cartPage.removeButton(BACKPACK).click();
    await cartPage.removeButton(BIKE_LIGHT).click();
    await cartPage.removeButton(BOLT_TSHIRT).click();

    await expect(cartPage.cartItems).toHaveCount(0);
    await expect(inventoryPage.cartBadge).not.toBeVisible();
  });

  test('TC_CART_REM_004 | Remove product via Product Detail page — badge decrements and button reverts', async ({ page }) => {
    const inventoryPage = new InventoryPage(page);

    // Add from detail page first
    await inventoryPage.productLink(JACKET).click();
    await page.waitForURL(/inventory-item\.html/);
    await page.locator('button', { hasText: 'Add to cart' }).click();
    await expect(inventoryPage.cartBadge).toHaveText('1');

    // Remove from the same detail page
    await page.locator('button', { hasText: 'Remove' }).click();

    await expect(inventoryPage.cartBadge).not.toBeVisible();
    await expect(page.locator('button', { hasText: 'Add to cart' })).toBeVisible();
  });
});
