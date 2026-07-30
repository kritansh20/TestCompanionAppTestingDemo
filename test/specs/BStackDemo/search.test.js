require('dotenv').config();
const { createDriver } = require('../../helpers/driver');
const assert = require('assert');
const LoginPage = require('../../pages/LoginPage');
const HomePage = require('../../pages/HomePage');
const { TEST_CREDENTIALS } = require('../../data/testData');

describe('BStackDemo - Search Functionality', function() {
  this.timeout(180000);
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

    // Wait for app to load then log in
    await loginPage.getAppTitle();
    await loginPage.login(TEST_CREDENTIALS.username, TEST_CREDENTIALS.password);
    await homePage.verifyHomePageLoaded();
  });

  after(async function() {
    // Keep session alive for debugging
  });

  describe('Search by product name', function() {
    it('TC-SEARCH-001: Searching by product name returns filtered results', async function() {
      // Get baseline product count
      const baselineText = await homePage.getProductCountText();
      const baselineMatch = baselineText.match(/^(\d+)/);
      assert.ok(baselineMatch, `Could not parse baseline count from: "${baselineText}"`);
      const baselineCount = parseInt(baselineMatch[1], 10);
      console.log(`Baseline product count: ${baselineCount}`);

      // Search for a known product
      const searchTerm = 'iPhone';
      await homePage.searchForProduct(searchTerm);

      // Wait for results to update
      const searchField = await homePage.getSearchField();
      await searchField.waitForDisplayed({ timeout: 5000 });

      // Verify product count label updated
      const filteredText = await homePage.getProductCountText();
      console.log(`Filtered product count text: "${filteredText}"`);
      assert.ok(
        filteredText.includes('Product(s) found'),
        `Product count label should contain "Product(s) found", got: "${filteredText}"`
      );

      // Verify filtered count is less than or equal to baseline
      const filteredMatch = filteredText.match(/^(\d+)/);
      assert.ok(filteredMatch, `Could not parse filtered count from: "${filteredText}"`);
      const filteredCount = parseInt(filteredMatch[1], 10);
      assert.ok(
        filteredCount <= baselineCount,
        `Filtered count (${filteredCount}) should be <= baseline (${baselineCount})`
      );
      assert.ok(filteredCount > 0, `Search for "${searchTerm}" should return at least one result`);
      console.log(`✓ Search returned ${filteredCount} result(s) for "${searchTerm}"`);
    });
  });

  describe('Product count label updates on search', function() {
    it('TC-SEARCH-002: Product count label reflects the number of search matches', async function() {
      // Clear previous search and get full count
      const searchField = await homePage.getSearchField();
      await searchField.clearValue();

      const fullCountText = await homePage.getProductCountText();
      const fullMatch = fullCountText.match(/^(\d+)/);
      assert.ok(fullMatch, `Could not parse full count from: "${fullCountText}"`);
      const fullCount = parseInt(fullMatch[1], 10);
      console.log(`Full product count: ${fullCount}`);

      // Search for a specific term
      const searchTerm = 'Samsung';
      await homePage.searchForProduct(searchTerm);

      const afterSearchText = await homePage.getProductCountText();
      console.log(`After search count text: "${afterSearchText}"`);

      const afterMatch = afterSearchText.match(/^(\d+)/);
      assert.ok(afterMatch, `Could not parse count after search from: "${afterSearchText}"`);
      const afterCount = parseInt(afterMatch[1], 10);

      assert.ok(
        afterCount <= fullCount,
        `Count after search (${afterCount}) should be <= full count (${fullCount})`
      );
      console.log(`✓ Product count label updated to ${afterCount} for "${searchTerm}"`);
    });
  });

  describe('No-match search shows zero results', function() {
    it('TC-SEARCH-003: Searching with a non-existent term shows zero results', async function() {
      // Clear previous search
      const searchField = await homePage.getSearchField();
      await searchField.clearValue();

      // Search for a term that should not match any product
      const noMatchTerm = 'xyznonexistentproduct123';
      await homePage.searchForProduct(noMatchTerm);

      const zeroCountText = await homePage.getProductCountText();
      console.log(`Zero-match count text: "${zeroCountText}"`);

      const zeroMatch = zeroCountText.match(/^(\d+)/);
      assert.ok(zeroMatch, `Could not parse count from: "${zeroCountText}"`);
      const zeroCount = parseInt(zeroMatch[1], 10);

      assert.strictEqual(zeroCount, 0, `Expected 0 results for "${noMatchTerm}", got ${zeroCount}`);
      console.log(`✓ Zero results shown for non-existent search term`);
    });
  });

  describe('Clearing search restores full product list', function() {
    it('TC-SEARCH-004: Clearing the search field restores the full product list', async function() {
      // Get full product count with a clean search field
      const searchField = await homePage.getSearchField();
      await searchField.clearValue();

      const fullCountText = await homePage.getProductCountText();
      const fullMatch = fullCountText.match(/^(\d+)/);
      assert.ok(fullMatch, `Could not parse full count from: "${fullCountText}"`);
      const fullCount = parseInt(fullMatch[1], 10);
      console.log(`Full product count before search: ${fullCount}`);

      // Perform a search to reduce results
      await homePage.searchForProduct('iPhone');
      const filteredText = await homePage.getProductCountText();
      const filteredMatch = filteredText.match(/^(\d+)/);
      assert.ok(filteredMatch, `Could not parse filtered count from: "${filteredText}"`);
      const filteredCount = parseInt(filteredMatch[1], 10);
      console.log(`Filtered count: ${filteredCount}`);

      // Clear the search field
      const searchFieldAgain = await homePage.getSearchField();
      await searchFieldAgain.clearValue();

      // Wait for product count to restore
      await driver.waitUntil(
        async () => {
          const text = await homePage.getProductCountText();
          const m = text.match(/^(\d+)/);
          return m && parseInt(m[1], 10) === fullCount;
        },
        { timeout: 10000, timeoutMsg: `Product count did not restore to ${fullCount} after clearing search` }
      );

      const restoredText = await homePage.getProductCountText();
      const restoredMatch = restoredText.match(/^(\d+)/);
      assert.ok(restoredMatch, `Could not parse restored count from: "${restoredText}"`);
      const restoredCount = parseInt(restoredMatch[1], 10);

      assert.strictEqual(
        restoredCount,
        fullCount,
        `Expected full count ${fullCount} after clearing search, got ${restoredCount}`
      );
      console.log(`✓ Full product list restored (${restoredCount} products) after clearing search`);
    });
  });
});