require('dotenv').config();
const { createDriver } = require('../../helpers/driver');
const assert = require('assert');
const LoginPage = require('../../pages/LoginPage');
const HomePage = require('../../pages/HomePage');
const { TEST_CREDENTIALS } = require('../../data/testData');

// Brand filter expected data (observed during live exploration session)
const BRAND_DATA = {
  All:     { count: 23 },
  Apple:   { count: 7 },
  Samsung: { count: 7 },
  Google:  { count: 3 },
  OnePlus: { count: 6 },
};

describe('BStackDemo - Brand Filter', function () {
  this.timeout(300000);
  let driver;
  let loginPage;
  let homePage;

  before(async function () {
    driver = await createDriver('android');
    console.log(`[MOBILE_SESSION_ID] ${driver.sessionId}`);
    console.log(`[MOBILE_APP_PACKAGE] com.bstack.demo`);

    loginPage = new LoginPage(driver);
    homePage  = new HomePage(driver);

    await loginPage.getAppTitle();
    await loginPage.enterUsername(TEST_CREDENTIALS.username);
    await loginPage.enterPassword(TEST_CREDENTIALS.password);
    await loginPage.clickLoginButton();
    await homePage.verifyHomePageLoaded();
  });

  after(async function () {
    // Session kept alive intentionally — do not close
  });

  // ─── Helper: parse the numeric count from "N Product(s) found" ───────────
  async function getProductCountNumber() {
    const countText = await homePage.getProductCountText();
    const match = countText.match(/^(\d+)\s+Product/);
    assert.ok(match, `Unexpected product count text: "${countText}"`);
    return parseInt(match[1], 10);
  }

  // ─── Helper: tap a brand tab and wait for the count label to update ───────
  async function tapBrandTab(brand) {
    const tab = await $(`~${brand}`);
    await tab.waitForDisplayed({ timeout: 10000 });
    await tab.click();
    const productCountEl = await $(homePage.selectors.productCount);
    await productCountEl.waitForDisplayed({ timeout: 10000 });
  }

  // ─── Helper: verify all visible products belong to the expected brand ─────
  async function verifyAllProductsBelongToBrand(expectedBrand) {
    // Product cards have content-desc like "iPhone 12, Apple, $799.00"
    const items = await $$(`android=new UiSelector().descriptionContains(", ${expectedBrand},")`);
    assert.ok(items.length > 0, `No products visible after selecting brand "${expectedBrand}"`);
    for (const item of items) {
      const desc = await item.getAttribute('content-desc');
      assert.ok(
        desc.includes(`, ${expectedBrand},`),
        `Product "${desc}" does not belong to brand "${expectedBrand}"`
      );
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  describe('Brand Tab Navigation', function () {

    it('should show all products when "All" tab is selected', async function () {
      await tapBrandTab('All');

      const count = await getProductCountNumber();
      assert.strictEqual(count, BRAND_DATA.All.count,
        `Expected ${BRAND_DATA.All.count} products for "All" but got ${count}`);
    });

    it('should filter to Apple products and show correct count', async function () {
      await tapBrandTab('Apple');

      const count = await getProductCountNumber();
      assert.strictEqual(count, BRAND_DATA.Apple.count,
        `Expected ${BRAND_DATA.Apple.count} Apple products but got ${count}`);

      await verifyAllProductsBelongToBrand('Apple');
    });

    it('should filter to Samsung products and show correct count', async function () {
      await tapBrandTab('Samsung');

      const count = await getProductCountNumber();
      assert.strictEqual(count, BRAND_DATA.Samsung.count,
        `Expected ${BRAND_DATA.Samsung.count} Samsung products but got ${count}`);

      await verifyAllProductsBelongToBrand('Samsung');
    });

    it('should filter to Google products and show correct count', async function () {
      await tapBrandTab('Google');

      const count = await getProductCountNumber();
      assert.strictEqual(count, BRAND_DATA.Google.count,
        `Expected ${BRAND_DATA.Google.count} Google products but got ${count}`);

      await verifyAllProductsBelongToBrand('Google');
    });

    it('should filter to OnePlus products and show correct count', async function () {
      // OnePlus tab may be off-screen — swipe the tab bar left to reveal it
      await browser.touchAction([
        { action: 'press',  x: 800, y: 567 },
        { action: 'moveTo', x: 400, y: 567 },
        { action: 'release' }
      ]).catch(() => {
        // Ignore if already visible
      });

      await tapBrandTab('OnePlus');

      const count = await getProductCountNumber();
      assert.strictEqual(count, BRAND_DATA.OnePlus.count,
        `Expected ${BRAND_DATA.OnePlus.count} OnePlus products but got ${count}`);

      await verifyAllProductsBelongToBrand('OnePlus');
    });

  });

  // ─────────────────────────────────────────────────────────────────────────
  describe('Brand Switching', function () {

    it('should update product list when switching between brands', async function () {
      // Switch to Apple — verify count and brand
      await tapBrandTab('Apple');
      const appleCount = await getProductCountNumber();
      assert.strictEqual(appleCount, BRAND_DATA.Apple.count,
        `Apple count mismatch: expected ${BRAND_DATA.Apple.count}, got ${appleCount}`);
      await verifyAllProductsBelongToBrand('Apple');

      // Switch to Samsung — verify count and brand changed
      await tapBrandTab('Samsung');
      const samsungCount = await getProductCountNumber();
      assert.strictEqual(samsungCount, BRAND_DATA.Samsung.count,
        `Samsung count mismatch: expected ${BRAND_DATA.Samsung.count}, got ${samsungCount}`);
      await verifyAllProductsBelongToBrand('Samsung');
    });

    it('should return to full product list when switching back to "All"', async function () {
      await tapBrandTab('Google');
      const googleCount = await getProductCountNumber();
      assert.strictEqual(googleCount, BRAND_DATA.Google.count,
        `Google count mismatch: expected ${BRAND_DATA.Google.count}, got ${googleCount}`);

      await tapBrandTab('All');
      const allCount = await getProductCountNumber();
      assert.strictEqual(allCount, BRAND_DATA.All.count,
        `Expected ${BRAND_DATA.All.count} products after returning to "All" but got ${allCount}`);

      assert.ok(allCount > googleCount,
        '"All" should show more products than the Google filter');
    });

  });

});