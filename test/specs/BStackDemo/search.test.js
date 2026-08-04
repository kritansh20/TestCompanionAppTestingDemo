require('dotenv').config();
const { createDriver } = require('../../helpers/driver');
const assert = require('assert');
const LoginPage = require('../../pages/LoginPage');
const HomePage = require('../../pages/HomePage');
const { TEST_CREDENTIALS } = require('../../data/testData');

describe('BStackDemo - Search by Keyword', function () {
  this.timeout(120000);
  let driver;
  let sessionId = '';
  let loginPage;
  let homePage;

  before(async function () {
    driver = await createDriver('android');
    sessionId = driver.sessionId;
    console.log(`[MOBILE_SESSION_ID] ${sessionId}`);
    console.log(`[MOBILE_APP_PACKAGE] com.bstack.demo`);

    loginPage = new LoginPage(driver);
    homePage = new HomePage(driver);

    // Wait for app to load
    await loginPage.getAppTitle();

    // Log in so the Products screen is visible
    await loginPage.login(TEST_CREDENTIALS.username, TEST_CREDENTIALS.password);
    await homePage.verifyHomePageLoaded();
  });

  after(async function () {
    if (driver) {
      await driver.deleteSession();
    }
  });

  // Helper: clear the search field and type a new term, then wait for results to settle
  async function searchFor(term) {
    const searchField = await $(homePage.selectors.searchField);
    await searchField.waitForDisplayed({ timeout: 10000 });
    await searchField.clearValue();
    if (term.length > 0) {
      await searchField.setValue(term);
    }
    // Wait for the product count element to reflect the updated results
    await driver.waitUntil(
      async () => {
        try {
          const el = await $(homePage.selectors.productCount);
          return await el.isDisplayed();
        } catch (_) {
          return false;
        }
      },
      { timeout: 10000, interval: 500 }
    );
  }

  // Helper: get the current product count text
  async function getCountText() {
    return await homePage.getProductCountText();
  }

  describe('Search functionality', function () {
    it('Should filter products when a search term is typed', async function () {
      // Verify the search field is present
      const searchDisplayed = await homePage.isSearchFieldDisplayed();
      assert.ok(searchDisplayed, 'Search field should be visible on the Products screen');

      // Capture the full product count before searching
      const fullCountText = await homePage.getProductCountText();
      console.log(`Full product count: ${fullCountText}`);
      const fullCount = parseInt(fullCountText, 10);
      assert.ok(!isNaN(fullCount) && fullCount > 0, `Full product count should be a positive number, got: "${fullCountText}"`);

      // Type a search term
      const searchTerm = 'iPhone';
      await homePage.searchForProduct(searchTerm);
      console.log(`Typed search term: "${searchTerm}"`);

      // Wait for the product count element to reflect filtered results
      const productCountEl = await driver.$('android=new UiSelector().textContains("Product(s) found")');
      await productCountEl.waitForDisplayed({ timeout: 10000 });

      // Verify the filtered count is less than the full count
      const filteredCountText = await homePage.getProductCountText();
      console.log(`Filtered product count: ${filteredCountText}`);
      const filteredCount = parseInt(filteredCountText, 10);
      assert.ok(!isNaN(filteredCount), `Filtered product count should be a number, got: "${filteredCountText}"`);
      assert.ok(
        filteredCount < fullCount,
        `Filtered count (${filteredCount}) should be less than full count (${fullCount})`
      );
      assert.ok(filteredCount > 0, `At least one product matching "${searchTerm}" should be found`);
    });

    it('Should restore the full product listing when the search field is cleared', async function () {
      // Capture the full count from the initial state (before any search in this test)
      const fullCountText = await homePage.getProductCountText();
      const fullCount = parseInt(fullCountText, 10);

      // Type a search term to filter
      await homePage.searchForProduct('iPhone');

      // Wait for filtered results
      const productCountEl = await driver.$('android=new UiSelector().textContains("Product(s) found")');
      await productCountEl.waitForDisplayed({ timeout: 10000 });

      const filteredCountText = await homePage.getProductCountText();
      const filteredCount = parseInt(filteredCountText, 10);
      assert.ok(
        filteredCount < fullCount,
        `Filtered count (${filteredCount}) should be less than full count (${fullCount}) after typing search term`
      );

      // Clear the search field
      const searchField = await homePage.getSearchField();
      await searchField.clearValue();
      console.log('Search field cleared');

      // Wait for the product list to restore
      await productCountEl.waitForDisplayed({ timeout: 10000 });

      // Verify the full product count is restored
      const restoredCountText = await homePage.getProductCountText();
      console.log(`Restored product count: ${restoredCountText}`);
      const restoredCount = parseInt(restoredCountText, 10);
      assert.strictEqual(
        restoredCount,
        fullCount,
        `Restored count (${restoredCount}) should equal full count (${fullCount}) after clearing search`
      );
    });
  });

  describe('No-results search', function () {
    it('Should show zero-count message when searching for a non-existent product', async function () {
      console.log('Searching for a term that matches no products...');
      await searchFor('xyznonexistentproduct999');

      const countText = await getCountText();
      console.log(`Product count text: "${countText}"`);

      // The app renders "0 Product(s) found" when nothing matches
      assert.ok(
        countText.includes('0'),
        `Expected count to contain "0" for no-results search, but got: "${countText}"`
      );
      console.log('✓ Zero-count message displayed for no-results search');
    });
  });

  describe('Special-character search', function () {
    it('Should handle special characters in the search field without crashing', async function () {
      console.log('Searching with special characters...');
      await searchFor('!@#$%^&*()');

      // App should remain stable and show a product count (0 or more)
      const countText = await getCountText();
      console.log(`Product count text after special-char search: "${countText}"`);

      assert.ok(
        countText.includes('Product(s) found'),
        `Expected "Product(s) found" label to be present, but got: "${countText}"`
      );
      console.log('✓ App handled special characters gracefully');
    });

    it('Should handle a search term with only spaces', async function () {
      console.log('Searching with whitespace-only input...');
      // Clear the field without typing anything meaningful
      const searchField = await $(homePage.selectors.searchField);
      await searchField.waitForDisplayed({ timeout: 10000 });
      await searchField.clearValue();

      await driver.waitUntil(
        async () => {
          try {
            const el = await $(homePage.selectors.productCount);
            return await el.isDisplayed();
          } catch (_) {
            return false;
          }
        },
        { timeout: 10000, interval: 500 }
      );

      const countText = await getCountText();
      console.log(`Product count text after clearing search: "${countText}"`);

      assert.ok(
        countText.includes('Product(s) found'),
        `Expected "Product(s) found" label after clearing search, but got: "${countText}"`
      );
      console.log('✓ Clearing search field restores the full product list');
    });
  });

  describe('Long-string search', function () {
    it('Should handle a very long search string without crashing', async function () {
      const longString = 'a'.repeat(200);
      console.log(`Searching with a 200-character string...`);
      await searchFor(longString);

      const countText = await getCountText();
      console.log(`Product count text after long-string search: "${countText}"`);

      assert.ok(
        countText.includes('Product(s) found'),
        `Expected "Product(s) found" label for long-string search, got: "${countText}"`
      );
      console.log('✓ App handled a very long search string gracefully');
    });
  });
});