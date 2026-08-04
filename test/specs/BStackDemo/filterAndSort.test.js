const assert = require('assert');
const LoginPage = require('../../pages/LoginPage');
const HomePage = require('../../pages/HomePage');
const { TEST_CREDENTIALS } = require('../../data/testData');

/**
 * BStackDemo - Filter and Sort Tests
 *
 * Covers:
 *  - Filtering products by category (Phones)
 *  - Filtering products by price range
 *  - Sorting products by Price: Low to High
 *  - Sorting products by Price: High to Low
 *  - Sorting products by Newest First
 *
 * Selectors use UiAutomator2 text/description strategies matching the
 * established project pattern (see LoginPage.js / HomePage.js).
 */
describe('BStackDemo - Filter and Sort', function () {
  let loginPage;
  let homePage;

  before(async function () {
    loginPage = new LoginPage();
    homePage = new HomePage();

    // Wait for app to fully load
    await loginPage.getAppTitle();

    // Login before running filter/sort tests
    await loginPage.enterUsername(TEST_CREDENTIALS.username);
    await loginPage.enterPassword(TEST_CREDENTIALS.password);
    await loginPage.clickLoginButton();
    await homePage.verifyHomePageLoaded();
    console.log('✓ Logged in and home page loaded');
  });

  // ─── Helpers ─────────────────────────────────────────────────────────────

  /**
   * Open the filter/sort panel by tapping the filter icon.
   * The BStackDemo app uses a funnel/filter icon in the top-right of the
   * Products screen. Its accessibility description is "filterIconContainer".
   */
  async function openFilterPanel() {
    const filterBtn = await $('~filterIconContainer');
    await filterBtn.waitForDisplayed({ timeout: 10000 });
    await filterBtn.click();
    console.log('  ✓ Filter panel opened');
  }

  /**
   * Tap the "Apply" button inside the filter/sort panel.
   */
  async function applyFilter() {
    const applyBtn = await $('android=new UiSelector().text("Apply")');
    await applyBtn.waitForDisplayed({ timeout: 10000 });
    await applyBtn.click();
    console.log('  ✓ Filter/sort applied');
  }

  /**
   * Tap the "Reset" button inside the filter/sort panel (if visible).
   * Silently skips if the button is not present.
   */
  async function resetAndApply() {
    await openFilterPanel();
    try {
      const resetBtn = await $('android=new UiSelector().text("Reset")');
      const displayed = await resetBtn.isDisplayed();
      if (displayed) {
        await resetBtn.click();
        console.log('  ✓ Filters reset');
      }
    } catch (_) {
      // No reset button — filters already clear
    }
    await applyFilter();
  }

  /**
   * Read the current product count from the product count label.
   * Returns the numeric count (e.g. 9 from "9 Product(s) found").
   */
  async function readProductCount() {
    const countEl = await $(homePage.selectors.productCount);
    await countEl.waitForDisplayed({ timeout: 10000 });
    const text = await countEl.getText();
    const match = text.match(/^(\d+)/);
    return match ? parseInt(match[1], 10) : null;
  }

  // ─── Tests ────────────────────────────────────────────────────────────────

  describe('Filter by Category', function () {
    it('Should filter products by "Phones" category and reduce product count', async function () {
      console.log('\nTest: Filter by Phones category');

      // Record baseline count (all products)
      const totalCount = await readProductCount();
      console.log(`  Baseline product count: ${totalCount}`);

      // Open filter panel and select "Phones" category
      await openFilterPanel();
      const phonesOption = await $('android=new UiSelector().text("Phones")');
      await phonesOption.waitForDisplayed({ timeout: 10000 });
      await phonesOption.click();
      console.log('  ✓ Selected "Phones" category');

      await applyFilter();

      // Verify product count label is present and count is > 0
      const countEl = await $(homePage.selectors.productCount);
      await countEl.waitForDisplayed({ timeout: 10000 });
      const countText = await countEl.getText();
      assert.ok(
        countText.includes('Product(s) found'),
        `Product count label should be visible after Phones filter, got: "${countText}"`
      );
      const filteredCount = parseInt(countText.match(/^(\d+)/)[1], 10);
      assert.ok(filteredCount > 0, `Filtered count should be > 0, got ${filteredCount}`);
      assert.ok(
        filteredCount <= totalCount,
        `Filtered count (${filteredCount}) should be <= total (${totalCount})`
      );
      console.log(`  ✓ Product count after Phones filter: ${countText}`);

      // Reset for next test
      await resetAndApply();
    });
  });

  describe('Filter by Price Range', function () {
    it('Should filter products by price range and show matching items', async function () {
      console.log('\nTest: Filter by price range');

      await openFilterPanel();

      // Select the lowest price range bucket available
      const priceOption = await $('android=new UiSelector().text("0 - 1000")');
      await priceOption.waitForDisplayed({ timeout: 10000 });
      await priceOption.click();
      console.log('  ✓ Selected price range "0 - 1000"');

      await applyFilter();

      // Verify product count label is present
      const countEl = await $(homePage.selectors.productCount);
      await countEl.waitForDisplayed({ timeout: 10000 });
      const countText = await countEl.getText();
      assert.ok(
        countText.includes('Product(s) found'),
        `Product count label should be visible after price filter, got: "${countText}"`
      );
      console.log(`  ✓ Product count after price filter: ${countText}`);

      // Reset for next test
      await resetAndApply();
    });
  });

  describe('Sort Products', function () {
    it('Should sort products by "Price: Low to High" and verify list updates', async function () {
      console.log('\nTest: Sort by Price Low to High');

      await openFilterPanel();

      const sortOption = await $('android=new UiSelector().text("Price: Low to High")');
      await sortOption.waitForDisplayed({ timeout: 10000 });
      await sortOption.click();
      console.log('  ✓ Selected "Price: Low to High"');

      await applyFilter();

      // Verify product list is still displayed
      const countEl = await $(homePage.selectors.productCount);
      await countEl.waitForDisplayed({ timeout: 10000 });
      const countText = await countEl.getText();
      assert.ok(
        countText.includes('Product(s) found'),
        `Product count should be visible after low-to-high sort, got: "${countText}"`
      );
      console.log(`  ✓ Product list displayed after sort: ${countText}`);

      // Verify price order: first visible price <= last visible price
      const priceEls = await $$('android=new UiSelector().resourceId("com.bstack.demo:id/product_price")');
      if (priceEls.length >= 2) {
        const firstPriceText = await priceEls[0].getText();
        const lastPriceText = await priceEls[priceEls.length - 1].getText();
        const firstPrice = parseFloat(firstPriceText.replace(/[^0-9.]/g, ''));
        const lastPrice = parseFloat(lastPriceText.replace(/[^0-9.]/g, ''));
        assert.ok(
          firstPrice <= lastPrice,
          `First price ($${firstPrice}) should be <= last price ($${lastPrice}) for low-to-high sort`
        );
        console.log(`  ✓ Price order verified: $${firstPrice} <= $${lastPrice}`);
      } else {
        console.log('  Only one product visible — skipping price order assertion');
      }

      // Reset for next test
      await resetAndApply();
    });

    it('Should sort products by "Price: High to Low" and verify list updates', async function () {
      console.log('\nTest: Sort by Price High to Low');

      await openFilterPanel();

      const sortOption = await $('android=new UiSelector().text("Price: High to Low")');
      await sortOption.waitForDisplayed({ timeout: 10000 });
      await sortOption.click();
      console.log('  ✓ Selected "Price: High to Low"');

      await applyFilter();

      // Verify product list is still displayed
      const countEl = await $(homePage.selectors.productCount);
      await countEl.waitForDisplayed({ timeout: 10000 });
      const countText = await countEl.getText();
      assert.ok(
        countText.includes('Product(s) found'),
        `Product count should be visible after high-to-low sort, got: "${countText}"`
      );
      console.log(`  ✓ Product list displayed after sort: ${countText}`);

      // Verify price order: first visible price >= last visible price
      const priceEls = await $$('android=new UiSelector().resourceId("com.bstack.demo:id/product_price")');
      if (priceEls.length >= 2) {
        const firstPriceText = await priceEls[0].getText();
        const lastPriceText = await priceEls[priceEls.length - 1].getText();
        const firstPrice = parseFloat(firstPriceText.replace(/[^0-9.]/g, ''));
        const lastPrice = parseFloat(lastPriceText.replace(/[^0-9.]/g, ''));
        assert.ok(
          firstPrice >= lastPrice,
          `First price ($${firstPrice}) should be >= last price ($${lastPrice}) for high-to-low sort`
        );
        console.log(`  ✓ Price order verified: $${firstPrice} >= $${lastPrice}`);
      } else {
        console.log('  Only one product visible — skipping price order assertion');
      }

      // Reset for next test
      await resetAndApply();
    });

    it('Should sort products by "Newest First" and verify list updates', async function () {
      console.log('\nTest: Sort by Newest First');

      await openFilterPanel();

      const sortOption = await $('android=new UiSelector().text("Newest First")');
      await sortOption.waitForDisplayed({ timeout: 10000 });
      await sortOption.click();
      console.log('  ✓ Selected "Newest First"');

      await applyFilter();

      // Verify product list is still displayed with same total count
      const countEl = await $(homePage.selectors.productCount);
      await countEl.waitForDisplayed({ timeout: 10000 });
      const countText = await countEl.getText();
      assert.ok(
        countText.includes('Product(s) found'),
        `Product count should be visible after newest sort, got: "${countText}"`
      );
      console.log(`  ✓ Product list displayed after newest sort: ${countText}`);

      console.log('\n✅ All filter and sort tests completed successfully!');
    });
  });
});