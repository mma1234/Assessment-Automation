import { Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

/** Logs in with the standard test user and waits for the inventory page. */
export async function loginAsStandardUser(page: Page): Promise<void> {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login('standard_user', 'secret_sauce');
  await page.waitForURL('**/inventory.html');
}

/** Adds a product to the cart by its visible name on the Inventory page. */
export async function addProductToCart(page: Page, productName: string): Promise<void> {
  const button = page
    .locator('.inventory_item')
    .filter({ hasText: productName })
    .locator('button');
  await button.click();
}
