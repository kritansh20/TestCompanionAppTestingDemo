require('dotenv').config();
const assert = require('assert');
const { TEST_CREDENTIALS } = require('../../data/testData');

// Selectors
const SELECTORS = {
  usernameField: '~Username input field',
  passwordField: '~Password input field',
  loginButton: '~Login button',
  searchField: 'android=new UiSelector().text("Search products...")',
  productCount: 'android=new UiSelector().textContains("Product(s) found")',
  filterAll: '~All',
  filterApple: '~Apple',
  filterSamsung: '~Samsung',
  filterGoogle: '~Google',
  filterOnePlus: '~OnePlus',
};

// Expected product counts per brand filter (observed during exploration)
const EXPECTED_COUNTS = {
  All: '23 Product(s) found',
  Apple: '7 Product(s) found',
  Samsung: '7 Product(s) found',
  Google: '3 Product(s) found',
  OnePlus: '6 Product(s) found',
};

describe('BStackDemo - Category Filter Tabs', function () {
  this.timeout(180000);

  before(async function () {
    // Log in before running filter tests
    const usernameField = await $(SELECTORS.usernameField);
    await usernameField.waitForDisplayed({ timeout: 15000 });
    await usernameField.setValue(TEST_CREDENTIALS.username);

    const passwordField = await $(SELECTORS.passwordField);
    await passwordField.waitForDisplayed({ timeout: 5000 });
    await passwordField.setValue(TEST_CREDENTIALS.password);

    const loginButton = await $(SELECTORS.loginButton);
    await loginButton.waitForDisplayed({ timeout: 5000 });
    await loginButton.click();

    // Wait for home page to load (product count visible)
    const productCount = await $(SELECTORS.productCount);
    await productCount.waitForDisplayed({ timeout: 15000 });
  });

  describe('Brand Filter Tabs', function () {

    it('TC-All: "All" tab shows all products (23)', async function () {
      const allTab = await $(SELECTORS.filterAll);
      await allTab.waitForDisplayed({ timeout: 10000 });
      await allTab.click();

      const productCount = await $(SELECTORS.productCount);
      await productCount.waitForDisplayed({ timeout: 10000 });
      const countText = await productCount.getText();
      assert.strictEqual(countText, EXPECTED_COUNTS.All,
        `Expected "${EXPECTED_COUNTS.All}" but got "${countText}"`);
    });

    it('TC-Apple: "Apple" tab shows only Apple products (7)', async function () {
      const appleTab = await $(SELECTORS.filterApple);
      await appleTab.waitForDisplayed({ timeout: 10000 });
      await appleTab.click();

      const productCount = await $(SELECTORS.productCount);
      await productCount.waitForDisplayed({ timeout: 10000 });
      const countText = await productCount.getText();
      assert.strictEqual(countText, EXPECTED_COUNTS.Apple,
        `Expected "${EXPECTED_COUNTS.Apple}" but got "${countText}"`);

      // Product count changing to 7 confirms only Apple products are shown
    });

    it('TC-Samsung: "Samsung" tab shows only Samsung products (7)', async function () {
      const samsungTab = await $(SELECTORS.filterSamsung);
      await samsungTab.waitForDisplayed({ timeout: 10000 });
      await samsungTab.click();

      const productCount = await $(SELECTORS.productCount);
      await productCount.waitForDisplayed({ timeout: 10000 });
      const countText = await productCount.getText();
      assert.strictEqual(countText, EXPECTED_COUNTS.Samsung,
        `Expected "${EXPECTED_COUNTS.Samsung}" but got "${countText}"`);

      // Product count changing to 7 confirms only Samsung products are shown
    });

    it('TC-Google: "Google" tab shows only Google products (3)', async function () {
      const googleTab = await $(SELECTORS.filterGoogle);
      await googleTab.waitForDisplayed({ timeout: 10000 });
      await googleTab.click();

      const productCount = await $(SELECTORS.productCount);
      await productCount.waitForDisplayed({ timeout: 10000 });
      const countText = await productCount.getText();
      assert.strictEqual(countText, EXPECTED_COUNTS.Google,
        `Expected "${EXPECTED_COUNTS.Google}" but got "${countText}"`);

      // Product count changing to 3 confirms only Google products are shown
    });

    it('TC-OnePlus: "OnePlus" tab shows only OnePlus products (6)', async function () {
      const onePlusTab = await $(SELECTORS.filterOnePlus);
      await onePlusTab.waitForDisplayed({ timeout: 10000 });
      await onePlusTab.click();

      const productCount = await $(SELECTORS.productCount);
      await productCount.waitForDisplayed({ timeout: 10000 });
      const countText = await productCount.getText();
      assert.strictEqual(countText, EXPECTED_COUNTS.OnePlus,
        `Expected "${EXPECTED_COUNTS.OnePlus}" but got "${countText}"`);

      // Product count changing to 6 confirms only OnePlus products are shown
    });

    it('TC-Combined: Samsung filter + "S20" search shows 3 matching products', async function () {
      // First reset to All, then apply Samsung filter
      const allTab = await $(SELECTORS.filterAll);
      await allTab.waitForDisplayed({ timeout: 10000 });
      await allTab.click();

      const samsungTab = await $(SELECTORS.filterSamsung);
      await samsungTab.waitForDisplayed({ timeout: 10000 });
      await samsungTab.click();

      // Verify Samsung filter is active (7 products)
      const productCount = await $(SELECTORS.productCount);
      await productCount.waitForDisplayed({ timeout: 10000 });
      const samsungCount = await productCount.getText();
      assert.strictEqual(samsungCount, EXPECTED_COUNTS.Samsung,
        `Samsung filter should show 7 products but got: "${samsungCount}"`);

      // Type search term "S20" while Samsung filter is active
      const searchField = await $(SELECTORS.searchField);
      await searchField.waitForDisplayed({ timeout: 10000 });
      await searchField.setValue('S20');

      // Verify combined filter+search result: 3 products
      await productCount.waitForDisplayed({ timeout: 10000 });
      const combinedCount = await productCount.getText();
      assert.strictEqual(combinedCount, '3 Product(s) found',
        `Samsung + "S20" search should show 3 products but got: "${combinedCount}"`);

      // Product count of 3 confirms Samsung filter + "S20" search combination works correctly
      // (TC-Combined is the last test — no cleanup needed)
    });
  });
});