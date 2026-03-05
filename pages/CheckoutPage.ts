import { Page, Locator } from '@playwright/test';

export class CheckoutPage {
  readonly page: Page;

  // Step One — Information
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly cancelButtonStepOne: Locator;
  readonly errorMessage: Locator;

  // Step Two — Overview
  readonly finishButton: Locator;
  readonly cancelButtonOverview: Locator;
  readonly itemTotal: Locator;
  readonly taxAmount: Locator;
  readonly totalAmount: Locator;

  // Confirmation
  readonly confirmationHeader: Locator;
  readonly backHomeButton: Locator;

  constructor(page: Page) {
    this.page = page;

    this.firstNameInput       = page.locator('[data-test="firstName"]');
    this.lastNameInput        = page.locator('[data-test="lastName"]');
    this.postalCodeInput      = page.locator('[data-test="postalCode"]');
    this.continueButton       = page.locator('[data-test="continue"]');
    this.cancelButtonStepOne  = page.locator('[data-test="cancel"]');
    this.errorMessage         = page.locator('[data-test="error"]');

    this.finishButton         = page.locator('[data-test="finish"]');
    this.cancelButtonOverview = page.locator('[data-test="cancel"]');
    this.itemTotal            = page.locator('.summary_subtotal_label');
    this.taxAmount            = page.locator('.summary_tax_label');
    this.totalAmount          = page.locator('.summary_total_label');

    this.confirmationHeader   = page.locator('.complete-header');
    this.backHomeButton       = page.locator('[data-test="back-to-products"]');
  }

  async fillInformation(firstName: string, lastName: string, postalCode: string) {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.postalCodeInput.fill(postalCode);
  }

  async clickContinue() {
    await this.continueButton.click();
  }

  async clickFinish() {
    await this.finishButton.click();
  }

  async getErrorText(): Promise<string> {
    return (await this.errorMessage.textContent()) ?? '';
  }

  /** Returns the numeric value from a summary label, e.g. "Item total: $39.98" → 39.98 */
  async parseSummaryAmount(locator: Locator): Promise<number> {
    const text = (await locator.textContent()) ?? '';
    const match = text.match(/\$?([\d.]+)/);
    return match ? parseFloat(match[1]) : 0;
  }
}
