const assert = require('assert');
const LoginPage = require('../../pages/LoginPage');
const HomePage = require('../../pages/HomePage');
const { TEST_CREDENTIALS } = require('../../data/testData');

describe('BStackDemo - Search Functionality', function() {
  let loginPage;
  let homePage;

  before(async function() {
    loginPage = new LoginPage();
    homePage = new HomePage();

    // Wait for app to fully load
    await loginPage.getAppTitle();

    // Login once before all search tests
    await loginPage.enterUsername(TEST_CREDENTIALS.username);
    await loginPage.enterPassword(TEST_CREDENTIALS.password);
    await loginPage.clickLoginButton();
    await homePage.verifyHomePageLoaded();
    console.log('✓ Logged in successfully');
  });

  describe('Search Tests', function() {

    afterEach(async function() {
      // Clear search field after each test to restore full product list
      const searchField = await $(homePage.selectors.searchField);
      const isDisplayed = await searchField.isDisplayed();
      if (isDisplayed) {
        await searchField.clearValue();
        // Wait for product list to restore
        await homePage.getProductCount();
      }
    });

    it('Should display matching results when searching by exact keyword', async function() {
      console.log('Test: Search by exact keyword "iPhone"');

      // Search for "iPhone"
      await homePage.searchForProduct('iPhone');
      console.log('✓ Typed "iPhone" in search field');

      // Verify product count text updates to show filtered results
      const productCountEl = await $(homePage.selectors.productCount);
      await productCountEl.waitForDisplayed({ timeout: 10000 });
      const countText = await productCountEl.getText();
      console.log(`✓ Product count after search: ${countText}`);

      // Results should show at least 1 product and contain "Product(s) found"
      assert.ok(countText.includes('Product(s) found'), `Expected "Product(s) found" in count text, got: "${countText}"`);

      // Extract the number and verify it is > 0
      const match = countText.match(/(\d+)\s+Product/);
      assert.ok(match, 'Product count text should contain a number');
      const count = parseInt(match[1], 10);
      assert.ok(count > 0, `Expected at least 1 result for "iPhone", got ${count}`);
      console.log(`✓ Search returned ${count} matching product(s)`);
    });

    it('Should display matching results when searching by partial keyword', async function() {
      console.log('Test: Search by partial keyword "Sam"');

      // Search for partial keyword "Sam" (matches Samsung products)
      await homePage.searchForProduct('Sam');
      console.log('✓ Typed "Sam" in search field');

      const productCountEl = await $(homePage.selectors.productCount);
      await productCountEl.waitForDisplayed({ timeout: 10000 });
      const countText = await productCountEl.getText();
      console.log(`✓ Product count after partial search: ${countText}`);

      assert.ok(countText.includes('Product(s) found'), `Expected "Product(s) found" in count text, got: "${countText}"`);

      const match = countText.match(/(\d+)\s+Product/);
      assert.ok(match, 'Product count text should contain a number');
      const count = parseInt(match[1], 10);
      assert.ok(count > 0, `Expected at least 1 result for partial keyword "Sam", got ${count}`);
      console.log(`✓ Partial search returned ${count} matching product(s)`);
    });

    it('Should show no results when searching for a non-existent product', async function() {
      console.log('Test: Search for non-existent product "xyznonexistent"');

      await homePage.searchForProduct('xyznonexistent');
      console.log('✓ Typed "xyznonexistent" in search field');

      // Wait for the product count element to update
      const productCountEl = await $(homePage.selectors.productCount);
      await productCountEl.waitForDisplayed({ timeout: 10000 });
      const countText = await productCountEl.getText();
      console.log(`✓ Product count after no-match search: ${countText}`);

      // Should show 0 products
      const match = countText.match(/(\d+)\s+Product/);
      if (match) {
        const count = parseInt(match[1], 10);
        assert.strictEqual(count, 0, `Expected 0 results for non-existent product, got ${count}`);
        console.log('✓ Correctly shows 0 products for non-existent search term');
      } else {
        // Some apps hide the count entirely when there are no results — that is also acceptable
        console.log('✓ Product count element not showing a number — no results state confirmed');
      }
    });

    it('Should restore all products after clearing the search field', async function() {
      console.log('Test: Clear search field restores full product list');

      // First get the full product count before searching
      const initialCountEl = await $(homePage.selectors.productCount);
      await initialCountEl.waitForDisplayed({ timeout: 10000 });
      const initialCountText = await initialCountEl.getText();
      const initialMatch = initialCountText.match(/(\d+)\s+Product/);
      assert.ok(initialMatch, 'Should have a product count before searching');
      const initialCount = parseInt(initialMatch[1], 10);
      console.log(`✓ Initial product count: ${initialCount}`);

      // Search for something to filter the list
      await homePage.searchForProduct('iPhone');
      console.log('✓ Typed "iPhone" to filter products');

      // Verify list is filtered
      const filteredCountEl = await $(homePage.selectors.productCount);
      await filteredCountEl.waitForDisplayed({ timeout: 10000 });
      const filteredCountText = await filteredCountEl.getText();
      const filteredMatch = filteredCountText.match(/(\d+)\s+Product/);
      const filteredCount = filteredMatch ? parseInt(filteredMatch[1], 10) : 0;
      console.log(`✓ Filtered product count: ${filteredCount}`);

      // Clear the search field
      const searchField = await $(homePage.selectors.searchField);
      await searchField.clearValue();
      console.log('✓ Cleared search field');

      // Wait for product list to restore
      const restoredCountEl = await $(homePage.selectors.productCount);
      await restoredCountEl.waitForDisplayed({ timeout: 10000 });
      const restoredCountText = await restoredCountEl.getText();
      console.log(`✓ Product count after clearing search: ${restoredCountText}`);

      assert.ok(restoredCountText.includes('Product(s) found'), `Expected "Product(s) found" after clearing search, got: "${restoredCountText}"`);

      const restoredMatch = restoredCountText.match(/(\d+)\s+Product/);
      assert.ok(restoredMatch, 'Product count text should contain a number after clearing search');
      const restoredCount = parseInt(restoredMatch[1], 10);
      assert.strictEqual(restoredCount, initialCount, `Expected ${initialCount} products after clearing search, got ${restoredCount}`);
      console.log(`✓ All ${restoredCount} products restored after clearing search`);

      console.log('\n✅ Search clear test completed successfully!');
    });
  });
});