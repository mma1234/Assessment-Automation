/**
 * Login Test Suite — SauceDemo (saucedemo.com)
 *
 * Covers: TC_LOGIN_001 → TC_LOGIN_010
 * Users tested: standard_user, locked_out_user
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';

const VALID_USERNAME = 'standard_user';
const VALID_PASSWORD = 'secret_sauce';

test.describe('Login — Valid Scenarios', () => {
  test('TC_LOGIN_001 | Successful login with standard_user', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login(VALID_USERNAME, VALID_PASSWORD);

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(page.locator('.title')).toHaveText('Products');
  });

  test('TC_LOGIN_008 | Password field masks typed characters', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
  });

  test('TC_LOGIN_009 | Successful logout after login', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    await loginPage.goto();
    await loginPage.login(VALID_USERNAME, VALID_PASSWORD);
    await page.waitForURL(/inventory\.html/);

    await inventoryPage.logout();

    await expect(page).toHaveURL(/\/$/);
    await expect(loginPage.loginButton).toBeVisible();
  });
});

test.describe('Login — Invalid / Negative Scenarios', () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('TC_LOGIN_002 | Locked-out user is blocked with appropriate error', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.login('locked_out_user', VALID_PASSWORD);

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText('Sorry, this user has been locked out');
    await expect(page).not.toHaveURL(/inventory\.html/);
  });

  test('TC_LOGIN_003 | Login with empty Username shows required field error', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.login('', VALID_PASSWORD);

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText('Username is required');
    await expect(page).not.toHaveURL(/inventory\.html/);
  });

  test('TC_LOGIN_004 | Login with empty Password shows required field error', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.login(VALID_USERNAME, '');

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText('Password is required');
    await expect(page).not.toHaveURL(/inventory\.html/);
  });

  test('TC_LOGIN_005 | Login with both fields empty shows Username required error', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.login('', '');

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText('Username is required');
    await expect(page).not.toHaveURL(/inventory\.html/);
  });

  test('TC_LOGIN_006 | Login with unrecognised username shows mismatch error', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.login('invalid_user', VALID_PASSWORD);

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText(
      'Username and password do not match any user in this service'
    );
    await expect(page).not.toHaveURL(/inventory\.html/);
  });

  test('TC_LOGIN_007 | Login with wrong password shows mismatch error', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.login(VALID_USERNAME, 'wrong_password');

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText(
      'Username and password do not match any user in this service'
    );
    await expect(page).not.toHaveURL(/inventory\.html/);
  });

  test('TC_LOGIN_010 | Accessing protected page without login redirects to login', async ({ page }) => {
    await page.goto('/inventory.html');

    // The app redirects back to the root login page
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('[data-test="error"]')).toBeVisible();
  });
});
