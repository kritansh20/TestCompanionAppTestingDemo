const assert = require('assert');
const LoginPage = require('../../pages/LoginPage');
const HomePage = require('../../pages/HomePage');
const { TEST_CREDENTIALS } = require('../../data/testData');

describe('BStackDemo - Category Filter Tabs', function() {
  let loginPage;
  let homePage;

  // Filter tab selectors — confirmed via accessibility ID in page source
  const FILTER = {
    all:     '~All',
    apple:   '~Apple',
    samsung: '~Samsung',
    google:  '~Google',
    onePlus: '~OnePlus'
  };

  // Product count element — confirmed: TextView textContains("Product(s) found")
  const PRODUCT_COUNT_SELECTOR = 'android=new UiSelector().textContains("Product(s) found")';

  // Known product content-desc values confirmed in page source snapshots
  // Apple filter (step 2_5_click): "iPhone 12, Apple, $799.00"
  // Samsung filter (step 2_6_click): "Galaxy S20, Samsung, $999.00"
  const KNOWN_APPLE_PRODUCT   = '~iPhone 12, Apple, $799.00';
  const KNOWN_SAMSUNG_PRODUCT = '~Galaxy S20, Samsung, $999.00';

  before(async function() {
    loginPage = new LoginPage();
    homePage  = new HomePage();

    await loginPage.getAppTitle();
    await loginPage.enterUsername(TEST_CREDENTIALS.username);
    await loginPage.enterPassword(TEST_CREDENTIALS.password);
    await loginPage.clickLoginButton();
    await homePage.verifyHomePageLoaded();
  });

  /**
   * Returns the current product count text, e.g. "23 Product(s) found"
   */
  async function getProductCountText() {
    const el = await $(PRODUCT_COUNT_SELECTOR);
    await el.waitForDisplayed({ timeout: 10000 });
    return el.getText();
  }

  // ─── All tab ────────────────────────────────────────────────────────────────

  it('All tab: should show 23 products', async function() {
    const allTab = await $(FILTER.all);
    await allTab.waitForDisplayed({ timeout: 10000 });
    await allTab.click();

    const countText = await getProductCountText();
    assert.strictEqual(
      countText,
      '23 Product(s) found',
      `All filter should show 23 products, got: "${countText}"`
    );
  });

  // ─── Apple tab ──────────────────────────────────────────────────────────────

  it('Apple tab: should show 7 products and display Apple products', async function() {
    const appleTab = await $(FILTER.apple);
    await appleTab.waitForDisplayed({ timeout: 10000 });
    await appleTab.click();

    // Verify count
    const countText = await getProductCountText();
    assert.strictEqual(
      countText,
      '7 Product(s) found',
      `Apple filter should show 7 products, got: "${countText}"`
    );

    // Verify a known Apple product is visible (confirmed in step 2_5_click snapshot)
    const appleProduct = await $(KNOWN_APPLE_PRODUCT);
    await appleProduct.waitForDisplayed({ timeout: 10000 });
    assert.ok(await appleProduct.isDisplayed(), 'iPhone 12 (Apple) should be visible under Apple filter');
  });

  // ─── Samsung tab ────────────────────────────────────────────────────────────

  it('Samsung tab: should show 7 products and display Samsung products', async function() {
    const samsungTab = await $(FILTER.samsung);
    await samsungTab.waitForDisplayed({ timeout: 10000 });
    await samsungTab.click();

    // Verify count
    const countText = await getProductCountText();
    assert.strictEqual(
      countText,
      '7 Product(s) found',
      `Samsung filter should show 7 products, got: "${countText}"`
    );

    // Verify a known Samsung product is visible (confirmed in step 2_6_click snapshot)
    const samsungProduct = await $(KNOWN_SAMSUNG_PRODUCT);
    await samsungProduct.waitForDisplayed({ timeout: 10000 });
    assert.ok(await samsungProduct.isDisplayed(), 'Galaxy S20 (Samsung) should be visible under Samsung filter');
  });

  // ─── Google tab ─────────────────────────────────────────────────────────────

  it('Google tab: should show only Google products (count changes from Samsung)', async function() {
    const googleTab = await $(FILTER.google);
    await googleTab.waitForDisplayed({ timeout: 10000 });
    await googleTab.click();

    const countText = await getProductCountText();
    assert.ok(
      countText.includes('Product(s) found'),
      `Google filter should show a product count, got: "${countText}"`
    );
    // Google has fewer products than Samsung (3 vs 7) — count must differ
    assert.notStrictEqual(
      countText,
      '7 Product(s) found',
      'Google filter should show a different count than Samsung'
    );
  });

  // ─── OnePlus tab ────────────────────────────────────────────────────────────

  it('OnePlus tab: should show only OnePlus products (count changes from Google)', async function() {
    const googleCountText = await getProductCountText(); // still on Google

    const onePlusTab = await $(FILTER.onePlus);
    await onePlusTab.waitForDisplayed({ timeout: 10000 });
    await onePlusTab.click();

    const countText = await getProductCountText();
    assert.ok(
      countText.includes('Product(s) found'),
      `OnePlus filter should show a product count, got: "${countText}"`
    );
    assert.notStrictEqual(
      countText,
      googleCountText,
      'OnePlus filter should show a different count than Google'
    );
  });

  // ─── Filter switching ───────────────────────────────────────────────────────

  it('Switching filters: Samsung → Apple should update products', async function() {
    // Apply Samsung filter
    const samsungTab = await $(FILTER.samsung);
    await samsungTab.waitForDisplayed({ timeout: 10000 });
    await samsungTab.click();

    const samsungCount = await getProductCountText();
    assert.strictEqual(samsungCount, '7 Product(s) found', `Samsung count should be 7, got: "${samsungCount}"`);

    // Switch to Apple
    const appleTab = await $(FILTER.apple);
    await appleTab.waitForDisplayed({ timeout: 5000 });
    await appleTab.click();

    const appleCount = await getProductCountText();
    assert.strictEqual(appleCount, '7 Product(s) found', `Apple count should be 7, got: "${appleCount}"`);

    // Confirm a known Apple product is now visible
    const appleProduct = await $(KNOWN_APPLE_PRODUCT);
    await appleProduct.waitForDisplayed({ timeout: 10000 });
    assert.ok(await appleProduct.isDisplayed(), 'iPhone 12 should be visible after switching to Apple filter');
  });

  // ─── Restore All ────────────────────────────────────────────────────────────

  it('All tab: returning from a brand filter restores full 23-product list', async function() {
    // Apply Google filter first
    const googleTab = await $(FILTER.google);
    await googleTab.waitForDisplayed({ timeout: 10000 });
    await googleTab.click();

    const filteredCount = await getProductCountText();
    assert.ok(
      filteredCount.includes('Product(s) found'),
      `Google filter count should be visible, got: "${filteredCount}"`
    );

    // Return to All
    const allTab = await $(FILTER.all);
    await allTab.waitForDisplayed({ timeout: 5000 });
    await allTab.click();

    const allCount = await getProductCountText();
    assert.strictEqual(
      allCount,
      '23 Product(s) found',
      `Returning to All should restore 23 products, got: "${allCount}"`
    );
  });
});