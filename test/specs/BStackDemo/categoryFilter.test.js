require('dotenv').config();
const assert = require('assert');
const { createDriver } = require('../../helpers/driver');
const { TEST_CREDENTIALS } = require('../../data/testData');

describe('BStackDemo - Category Filter Tabs', function () {
  this.timeout(180000);
  let driver;
  let sessionId = '';

  // Selectors — all grounded in exploration session page-source / interactions
  const sel = {
    usernameField: '~Username input field',
    passwordField: '~Password input field',
    loginButton:   '~Login button',
    filterAll:     '~All',
    filterApple:   '~Apple',
    filterSamsung: '~Samsung',
    filterGoogle:  '~Google',
    filterOnePlus: '~OnePlus',
    // productCount: proven selector from HomePage.js (textContains "Product(s) found")
    productCount:  'android=new UiSelector().textContains("Product(s) found")',
  };

  before(async function () {
    driver = await createDriver('android');
    sessionId = driver.sessionId;
    console.log(`[MOBILE_SESSION_ID] ${sessionId}`);
    console.log(`[MOBILE_APP_PACKAGE] com.bstack.demo`);

    // Wait for login screen — username field is the first interactable element
    const usernameEl = await driver.$(sel.usernameField);
    await usernameEl.waitForDisplayed({ timeout: 15000 });
    await usernameEl.clearValue();
    await usernameEl.setValue(TEST_CREDENTIALS.username);

    const passwordEl = await driver.$(sel.passwordField);
    await passwordEl.waitForDisplayed({ timeout: 10000 });
    await passwordEl.clearValue();
    await passwordEl.setValue(TEST_CREDENTIALS.password);

    const loginBtn = await driver.$(sel.loginButton);
    await loginBtn.waitForDisplayed({ timeout: 10000 });
    await loginBtn.click();

    // Wait for home screen — All filter tab appears after login
    const allTab = await driver.$(sel.filterAll);
    await allTab.waitForDisplayed({ timeout: 15000 });
  });

  after(async function () {
    // Session kept alive — do not close
  });

  /**
   * Click a filter tab and return the product count text.
   * e.g. "7 Product(s) found"
   */
  async function applyFilterAndGetCount(filterSelector) {
    const tab = await driver.$(filterSelector);
    await tab.waitForDisplayed({ timeout: 10000 });
    await tab.click();

    const countEl = await driver.$(sel.productCount);
    await countEl.waitForDisplayed({ timeout: 10000 });
    return await countEl.getText();
  }

  // ─── All filter ────────────────────────────────────────────────────────────

  describe('Filter Tab — All', function () {
    it('should show 23 products when "All" filter is selected', async function () {
      const countText = await applyFilterAndGetCount(sel.filterAll);
      assert.ok(
        countText.includes('23'),
        `Expected count to include "23" but got: "${countText}"`
      );
    });
  });

  // ─── Apple filter ──────────────────────────────────────────────────────────

  describe('Filter Tab — Apple', function () {
    it('should show 7 products when "Apple" filter is selected', async function () {
      const countText = await applyFilterAndGetCount(sel.filterApple);
      assert.ok(
        countText.includes('7'),
        `Expected count to include "7" but got: "${countText}"`
      );
    });
  });

  // ─── Samsung filter ────────────────────────────────────────────────────────

  describe('Filter Tab — Samsung', function () {
    it('should show 7 products when "Samsung" filter is selected', async function () {
      const countText = await applyFilterAndGetCount(sel.filterSamsung);
      assert.ok(
        countText.includes('7'),
        `Expected count to include "7" but got: "${countText}"`
      );
    });
  });

  // ─── Google filter ─────────────────────────────────────────────────────────

  describe('Filter Tab — Google', function () {
    it('should show 3 products when "Google" filter is selected', async function () {
      const countText = await applyFilterAndGetCount(sel.filterGoogle);
      assert.ok(
        countText.includes('3'),
        `Expected count to include "3" but got: "${countText}"`
      );
    });
  });

  // ─── OnePlus filter ────────────────────────────────────────────────────────

  describe('Filter Tab — OnePlus', function () {
    it('should show 6 products when "OnePlus" filter is selected', async function () {
      const countText = await applyFilterAndGetCount(sel.filterOnePlus);
      assert.ok(
        countText.includes('6'),
        `Expected count to include "6" but got: "${countText}"`
      );
    });
  });

  // ─── Filter switching ──────────────────────────────────────────────────────

  describe('Filter Switching', function () {
    it('should update count when switching from Apple to Samsung', async function () {
      const appleCount = await applyFilterAndGetCount(sel.filterApple);
      assert.ok(appleCount.includes('7'), `Apple filter: expected "7", got: "${appleCount}"`);

      const samsungCount = await applyFilterAndGetCount(sel.filterSamsung);
      assert.ok(samsungCount.includes('7'), `Samsung filter: expected "7", got: "${samsungCount}"`);
    });

    it('should restore all 23 products when switching back to "All"', async function () {
      const googleCount = await applyFilterAndGetCount(sel.filterGoogle);
      assert.ok(googleCount.includes('3'), `Google filter: expected "3", got: "${googleCount}"`);

      const allCount = await applyFilterAndGetCount(sel.filterAll);
      assert.ok(allCount.includes('23'), `All filter: expected "23", got: "${allCount}"`);
    });

    it('should cycle through all filters and verify counts', async function () {
      const cases = [
        { selector: sel.filterAll,     expected: '23' },
        { selector: sel.filterApple,   expected: '7'  },
        { selector: sel.filterSamsung, expected: '7'  },
        { selector: sel.filterGoogle,  expected: '3'  },
        { selector: sel.filterOnePlus, expected: '6'  },
      ];

      for (const { selector, expected } of cases) {
        const countText = await applyFilterAndGetCount(selector);
        assert.ok(
          countText.includes(expected),
          `Filter "${selector}": expected count "${expected}" but got: "${countText}"`
        );
      }
    });
  });
});