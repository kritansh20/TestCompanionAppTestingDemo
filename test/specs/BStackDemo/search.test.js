const assert = require('assert');
const LoginPage = require('../../pages/LoginPage');
const HomePage = require('../../pages/HomePage');
const { TEST_CREDENTIALS } = require('../../data/testData');

describe('BStackDemo - Product Search', function() {
  let loginPage;
  let homePage;

  // Selector for the search EditText (no resource-id; identified by class)
  const SEARCH_FIELD = 'android=new UiSelector().className("android.widget.EditText")';

  before(async function() {
    loginPage = new LoginPage();
    homePage = new HomePage();

    // Wait for login screen
    await loginPage.getAppTitle();

    // Login
    await loginPage.enterUsername(TEST_CREDENTIALS.username);
    await loginPage.enterPassword(TEST_CREDENTIALS.password);
    await loginPage.clickLoginButton();

    // Verify home page loaded with all products
    await homePage.verifyHomePageLoaded();
  });

  describe('Search by product name', function() {
    it('Should filter products when searching for "iPhone"', async function() {
      const searchField = await $(SEARCH_FIELD);
      await searchField.waitForDisplayed({ timeout: 10000 });
      await searchField.setValue('iPhone');

      const countText = await homePage.getProductCountText();
      assert.ok(
        countText.includes('Product(s) found'),
        `Product count label should be visible, got: "${countText}"`
      );
      const count = parseInt(countText, 10);
      assert.ok(count > 0, `Expected at least 1 iPhone result, got: ${count}`);
      assert.ok(count < 23, `Filtered count (${count}) should be less than total (23)`);
    });
  });

  describe('Search result count updates correctly', function() {
    it('Should show correct count after searching for "iPhone"', async function() {
      // Clear any previous search and re-enter
      const searchField = await $(SEARCH_FIELD);
      await searchField.waitForDisplayed({ timeout: 10000 });
      await searchField.clearValue();
      await searchField.setValue('iPhone');

      const countText = await homePage.getProductCountText();
      assert.strictEqual(
        countText,
        '7 Product(s) found',
        `Expected "7 Product(s) found" but got "${countText}"`
      );
    });
  });

  describe('Search with no matching results', function() {
    it('Should show 0 products for a term with no matches', async function() {
      const searchField = await $(SEARCH_FIELD);
      await searchField.waitForDisplayed({ timeout: 10000 });
      await searchField.clearValue();
      await searchField.setValue('zzznomatch');

      const countText = await homePage.getProductCountText();
      assert.strictEqual(
        countText,
        '0 Product(s) found',
        `Expected "0 Product(s) found" but got "${countText}"`
      );
    });
  });

  describe('Clear search field restores all products', function() {
    it('Should restore all 23 products after clearing the search field', async function() {
      const searchField = await $(SEARCH_FIELD);
      await searchField.waitForDisplayed({ timeout: 10000 });
      await searchField.clearValue();

      const countText = await homePage.getProductCountText();
      assert.strictEqual(
        countText,
        '23 Product(s) found',
        `Expected "23 Product(s) found" after clearing, but got "${countText}"`
      );
    });
  });

  describe('Partial and case-insensitive search', function() {
    it('Should find products with a partial term "iphone 12"', async function() {
      const searchField = await $(SEARCH_FIELD);
      await searchField.waitForDisplayed({ timeout: 10000 });
      await searchField.clearValue();
      await searchField.setValue('iphone 12');

      const countText = await homePage.getProductCountText();
      assert.ok(
        countText.includes('Product(s) found'),
        `Product count label should be visible, got: "${countText}"`
      );
      const count = parseInt(countText, 10);
      assert.ok(count > 0, `Expected at least 1 result for "iphone 12", got: ${count}`);
    });

    afterEach(async function() {
      // Reset search field after each test so tests are independent
      try {
        const searchField = await $(SEARCH_FIELD);
        const displayed = await searchField.isDisplayed();
        if (displayed) {
          await searchField.clearValue();
        }
      } catch (_) {
        // ignore cleanup errors
      }
    });
  });
});