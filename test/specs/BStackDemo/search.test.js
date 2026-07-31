require('dotenv').config();
const { createDriver } = require('../../helpers/driver');
const assert = require('assert');
const LoginPage = require('../../pages/LoginPage');
const HomePage = require('../../pages/HomePage');
const { TEST_CREDENTIALS } = require('../../data/testData');

// Selectors observed during exploration session
// The search field has no resource-id; use className since it's the only EditText on the home screen
const SEARCH_FIELD_SELECTOR = 'android=new UiSelector().className("android.widget.EditText")';
const PRODUCT_COUNT_SELECTOR = 'android=new UiSelector().textContains("Product(s) found")';

describe('BStackDemo - Product Search', function() {
  this.timeout(120000);
  let driver;
  let sessionId = "";
  let loginPage;
  let homePage;

  before(async function() {
    driver = await createDriver('android');
    sessionId = driver.sessionId;
    console.log(`[MOBILE_SESSION_ID] ${sessionId}`);
    console.log(`[MOBILE_APP_PACKAGE] com.bstack.demo`);

    loginPage = new LoginPage(driver);
    homePage = new HomePage(driver);

    // Wait for app to load
    await loginPage.getAppTitle();

    // Log in before search tests
    await loginPage.enterUsername(TEST_CREDENTIALS.username);
    await loginPage.enterPassword(TEST_CREDENTIALS.password);
    await loginPage.clickLoginButton();

    // Verify home page loaded
    await homePage.verifyHomePageLoaded();
  });

  after(async function() {
    // Keep session alive for debugging
  });

  describe('Search Functionality', function() {

    it('TC-SEARCH-01: Should filter products by name when typing in search bar', async function() {
      console.log('Step 1: Verify full product list is shown initially...');
      const searchField = await $(SEARCH_FIELD_SELECTOR);
      await searchField.waitForDisplayed({ timeout: 10000 });

      const productCountEl = await $(PRODUCT_COUNT_SELECTOR);
      await productCountEl.waitForDisplayed({ timeout: 10000 });
      const initialCountText = await productCountEl.getText();
      console.log(`Initial count: ${initialCountText}`);
      assert.ok(
        initialCountText.includes('Product(s) found'),
        `Expected product count label but got: "${initialCountText}"`
      );

      console.log('Step 2: Type "iPhone" in search bar...');
      await searchField.setValue('iPhone');

      console.log('Step 3: Verify product count updates to filtered results...');
      await productCountEl.waitForDisplayed({ timeout: 10000 });
      const filteredCountText = await productCountEl.getText();
      console.log(`Filtered count: ${filteredCountText}`);

      assert.ok(
        filteredCountText.includes('Product(s) found'),
        `Expected filtered count label but got: "${filteredCountText}"`
      );

      // Filtered count must be less than initial (23) and greater than 0
      const filteredNum = parseInt(filteredCountText.match(/^(\d+)/)[1], 10);
      const initialNum = parseInt(initialCountText.match(/^(\d+)/)[1], 10);
      assert.ok(
        filteredNum < initialNum,
        `Filtered count (${filteredNum}) should be less than initial count (${initialNum})`
      );
      assert.ok(filteredNum > 0, `Filtered count should be > 0 for "iPhone" search`);

      console.log(`✓ Search filtered from ${initialNum} to ${filteredNum} products`);
    });

    it('TC-SEARCH-02: Should show 0 results for a term that matches no products', async function() {
      console.log('Step 1: Clear any existing search text...');
      const searchField = await $(SEARCH_FIELD_SELECTOR);
      await searchField.waitForDisplayed({ timeout: 10000 });
      await searchField.clearValue();

      // Wait for full list to restore before typing new term
      const productCountEl = await $(PRODUCT_COUNT_SELECTOR);
      await productCountEl.waitForDisplayed({ timeout: 10000 });

      console.log('Step 2: Type a term that yields no results...');
      await searchField.setValue('zzznoresults');

      console.log('Step 3: Verify product count shows 0...');
      await productCountEl.waitForDisplayed({ timeout: 10000 });
      const noResultsText = await productCountEl.getText();
      console.log(`No-results count: ${noResultsText}`);

      assert.strictEqual(
        noResultsText,
        '0 Product(s) found',
        `Expected "0 Product(s) found" but got: "${noResultsText}"`
      );
      console.log('✓ No results shown for unmatched search term');
    });

    it('TC-SEARCH-03: Should restore full product list when search is cleared', async function() {
      console.log('Step 1: Search term "zzznoresults" is active from previous test...');
      const searchField = await $(SEARCH_FIELD_SELECTOR);
      await searchField.waitForDisplayed({ timeout: 10000 });

      console.log('Step 2: Clear the search field...');
      await searchField.clearValue();

      console.log('Step 3: Verify full product list is restored...');
      const productCountEl = await $(PRODUCT_COUNT_SELECTOR);
      await productCountEl.waitForDisplayed({ timeout: 10000 });
      const restoredCountText = await productCountEl.getText();
      console.log(`Restored count: ${restoredCountText}`);

      assert.strictEqual(
        restoredCountText,
        '23 Product(s) found',
        `Expected "23 Product(s) found" after clearing search but got: "${restoredCountText}"`
      );
      console.log('✓ Full product list restored after clearing search');
    });
  });
});