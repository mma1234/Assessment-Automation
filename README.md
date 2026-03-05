# SauceDemo — Playwright Automation Test Suite

Mid-Senior QA Assessment | **Chinecherem Benedict** | 05/03/2026

Automated end-to-end tests for [SauceDemo](https://www.saucedemo.com) using **Playwright** and the **Page Object Model** pattern.

---

## Coverage

| Suite | Test Cases | Scenarios |
|---|---|---|
| `login.spec.ts` | TC_LOGIN_001–010 | Valid login, locked user, empty fields, wrong credentials, password masking, logout, unauthenticated access |
| `cart.spec.ts` | TC_CART_ADD_001–005, TC_CART_REM_001–004 | Add single/multiple products, add from detail page, verify contents, cart persistence, remove via inventory/cart/detail page |
| `checkout.spec.ts` | TC_CHECKOUT_001–008 | Full checkout, order total validation, empty field errors, cancel from Step 1 & Overview, cart cleared post-order |

---

## Project Structure

```
├── pages/
│   ├── LoginPage.ts       # Login page interactions
│   ├── InventoryPage.ts   # Inventory / product listing
│   ├── CartPage.ts        # Shopping cart
│   └── CheckoutPage.ts    # Checkout steps 1 & 2 + confirmation
├── tests/
│   ├── login.spec.ts
│   ├── cart.spec.ts
│   └── checkout.spec.ts
├── utils/
│   └── helpers.ts         # Shared login helper & addProductToCart
├── playwright.config.ts
└── package.json
```

---

## Getting Started

### Prerequisites
- Node.js v18+

### Install

```bash
npm install
npx playwright install --with-deps
```

### Run Tests

```bash
# All tests (headless)
npm test

# All tests (headed — watch the browser)
npm run test:headed

# Interactive UI mode
npm run test:ui

# Individual suites
npm run test:login
npm run test:cart
npm run test:checkout

# Open the HTML report after a run
npm run test:report
```

---

## Configuration

Tests run against **Chromium** and **Firefox** by default (see `playwright.config.ts`).
Screenshots and videos are captured on failure and stored in `test-results/`.
