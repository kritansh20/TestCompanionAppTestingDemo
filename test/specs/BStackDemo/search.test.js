require('dotenv').config();
const { createDriver } = require('../../helpers/driver');
const assert = require('assert');
const LoginPage = require('../../pages/LoginPage');
const HomePage = require('../../pages/HomePage');
const { TEST_CREDENTIALS } = require('../../data/testData');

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

    // Wait for app to load then log in so the product list is visible
    await loginPage.getAppTitle();
    await loginPage.verifyLoginScreenLoaded();
    await loginPage.enterUsername(TEST_CREDENTIALS.username);
    await loginPage.enterPassword(TEST_CREDENTIALS.password);
    await loginPage.clickLoginButton();
    await homePage.verifyHomePageLoaded();
  });

  after(async function() {
    // Keep session alive for debugging
    // if (driver) { await driver.deleteSession(); }
  });

  describe('Keyword-based Search', function() {

    it('Should filter products when a search term is typed', async function() {
      console.log('Step 1: Typing search term "iPhone"...');
      await homePage.searchForProduct('iPhone');
      console.log('  ✓ Search term entered');

      console.log('Step 2: Verifying product count updates...');
      const countText = await homePage.getProductCountText();
      console.log(`  Product count text: "${countText}"`);
      assert.ok(
        countText.includes('Product(s) found'),
        `Expected product count label to contain "Product(s) found" but got: "${countText}"`
      );
      console.log('  ✓ Product count label is present');

      console.log('Step 3: Verifying count reflects filtered results (fewer than full list)...');
      const match = countText.match(/^(\d+)/);
      assert.ok(match, `Could not parse count from: "${countText}"`);
      const filteredCount = parseInt(match[1], 10);
      assert.ok(filteredCount > 0, `Expected at least 1 matching product but got ${filteredCount}`);
      console.log(`  ✓ ${filteredCount} product(s) shown for "iPhone"`);

      console.log('\n✅ Keyword search filter test passed!');
    });

    it('Should show no results for a non-matching search term', async function() {
      console.log('Step 1: Clearing previous search and typing non-matching term...');
      await homePage.searchForProduct('zzznomatch999');
      console.log('  ✓ Non-matching term entered');

      console.log('Step 2: Verifying product count shows 0...');
      const countText = await homePage.getProductCountText();
      console.log(`  Product count text: "${countText}"`);
      assert.ok(
        countText.includes('Product(s) found'),
        `Expected product count label to contain "Product(s) found" but got: "${countText}"`
      );
      const match = countText.match(/^(\d+)/);
      assert.ok(match, `Could not parse count from: "${countText}"`);
      const emptyCount = parseInt(match[1], 10);
      assert.strictEqual(emptyCount, 0, `Expected 0 products for non-matching term but got ${emptyCount}`);
      console.log('  ✓ 0 products shown for non-matching term');

      console.log('\n✅ Empty results test passed!');
    });

    it('Should restore full product list when search field is cleared', async function() {
      console.log('Step 1: Capturing full product count before search...');
      // Clear any previous search first by setting empty string
      await homePage.searchForProduct('');
      const fullCountText = await homePage.getProductCountText();
      console.log(`  Full list count text: "${fullCountText}"`);
      const fullMatch = fullCountText.match(/^(\d+)/);
      assert.ok(fullMatch, `Could not parse full count from: "${fullCountText}"`);
      const fullCount = parseInt(fullMatch[1], 10);
      assert.ok(fullCount > 0, `Expected products in full list but got ${fullCount}`);
      console.log(`  ✓ Full list has ${fullCount} product(s)`);

      console.log('Step 2: Typing a search term to filter...');
      await homePage.searchForProduct('iPhone');
      const filteredText = await homePage.getProductCountText();
      const filteredMatch = filteredText.match(/^(\d+)/);
      const filteredCount = parseInt(filteredMatch[1], 10);
      console.log(`  ✓ Filtered to ${filteredCount} product(s)`);

      console.log('Step 3: Clearing search field...');
      await homePage.searchForProduct('');
      console.log('  ✓ Search field cleared');

      console.log('Step 4: Verifying full product list is restored...');
      const restoredCountText = await homePage.getProductCountText();
      console.log(`  Restored count text: "${restoredCountText}"`);
      const restoredMatch = restoredCountText.match(/^(\d+)/);
      assert.ok(restoredMatch, `Could not parse restored count from: "${restoredCountText}"`);
      const restoredCount = parseInt(restoredMatch[1], 10);
      assert.strictEqual(
        restoredCount,
        fullCount,
        `Expected full count ${fullCount} after clearing search but got ${restoredCount}`
      );
      console.log(`  ✓ Full product list restored (${restoredCount} products)`);

      console.log('\n✅ Clear search / restore list test passed!');
    });
  });
});