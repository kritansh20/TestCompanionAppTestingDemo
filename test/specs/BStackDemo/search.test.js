require('dotenv').config();
const { createDriver } = require('../../helpers/driver');
const assert = require('assert');
const LoginPage = require('../../pages/LoginPage');
const HomePage = require('../../pages/HomePage');
const { TEST_CREDENTIALS } = require('../../data/testData');

describe('BStackDemo - Search Functionality', function() {
  this.timeout(120000);
  let driver;
  let sessionId = '';
  let loginPage;
  let homePage;

  before(async function() {
    driver = await createDriver('android');
    sessionId = driver.sessionId;
    console.log(`[MOBILE_SESSION_ID] ${sessionId}`);
    console.log(`[MOBILE_APP_PACKAGE] com.bstack.demo`);

    loginPage = new LoginPage(driver);
    homePage = new HomePage(driver);

    // Wait for app to load then login
    await loginPage.getAppTitle();
    await loginPage.login(TEST_CREDENTIALS.username, TEST_CREDENTIALS.password);

    // Wait for home page to be ready
    await homePage.verifyHomePageLoaded();
  });

  after(async function() {
    // Session kept alive per project convention
  });

  describe('Search Feature', function() {

    it('TC-SEARCH-01: Should filter products when a search term is typed', async function() {
      console.log('Step 1: Verify home page shows products before search...');
      const initialCountText = await homePage.getProductCountText();
      console.log(`  Initial product count text: "${initialCountText}"`);
      assert.ok(initialCountText.includes('Product(s) found'), 'Product count should be visible before search');

      console.log('Step 2: Type a search term in the search field...');
      await homePage.searchForProduct('t-shirt');

      console.log('Step 3: Verify product count updates to reflect filtered results...');
      const filteredCountText = await homePage.getProductCountText();
      console.log(`  Filtered product count text: "${filteredCountText}"`);
      assert.ok(filteredCountText.includes('Product(s) found'), 'Product count should still be visible after search');

      // The filtered count should differ from the initial count (fewer results)
      assert.notStrictEqual(filteredCountText, initialCountText, 'Product count should change after filtering');

      console.log('✅ TC-SEARCH-01 passed: Search filters products correctly');
    });

    it('TC-SEARCH-02: Should show zero results for a term that yields no products', async function() {
      console.log('Step 1: Clear previous search and type a non-existent term...');
      // Use class-based selector — the field has no resource-id/content-desc and its text
      // changes after typing, so UiSelector().text("Search products...") fails mid-test.
      const searchField = await $('android=new UiSelector().className("android.widget.EditText")');
      await searchField.waitForDisplayed({ timeout: 10000 });
      await searchField.clearValue();
      await searchField.setValue('xyznonexistentproduct123');

      console.log('Step 2: Verify product count shows 0 results...');
      const noResultsText = await homePage.getProductCountText();
      console.log(`  No-results count text: "${noResultsText}"`);
      assert.ok(
        noResultsText.startsWith('0 Product(s) found'),
        `Expected "0 Product(s) found" but got "${noResultsText}"`
      );

      console.log('✅ TC-SEARCH-02 passed: No results shown for unmatched search term');
    });

    it('TC-SEARCH-03: Should restore all products when search is cleared', async function() {
      // Use class-based selector throughout — stable regardless of current field text value
      const getSearchFieldByClass = async () => {
        const el = await $('android=new UiSelector().className("android.widget.EditText")');
        await el.waitForDisplayed({ timeout: 10000 });
        return el;
      };

      console.log('Step 1: Clear any leftover search and record the full product count...');
      const fieldForReset = await getSearchFieldByClass();
      await fieldForReset.clearValue();
      const fullCountText = await homePage.getProductCountText();
      console.log(`  Full product count text: "${fullCountText}"`);

      console.log('Step 2: Type a search term to filter results...');
      const fieldForSearch = await getSearchFieldByClass();
      await fieldForSearch.setValue('t-shirt');
      const filteredText = await homePage.getProductCountText();
      console.log(`  Filtered count text: "${filteredText}"`);
      assert.notStrictEqual(filteredText, fullCountText, 'Count should change after filtering');

      console.log('Step 3: Clear the search field...');
      const fieldForClear = await getSearchFieldByClass();
      await fieldForClear.clearValue();

      console.log('Step 4: Verify all products are restored...');
      const restoredCountText = await homePage.getProductCountText();
      console.log(`  Restored product count text: "${restoredCountText}"`);
      assert.strictEqual(
        restoredCountText,
        fullCountText,
        `Expected full count "${fullCountText}" after clearing search, but got "${restoredCountText}"`
      );

      console.log('✅ TC-SEARCH-03 passed: Clearing search restores all products');
    });

  });
});