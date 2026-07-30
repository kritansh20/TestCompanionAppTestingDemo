require('dotenv').config();
const { createDriver } = require('../../helpers/driver');
const assert = require('assert');
const LoginPage = require('../../pages/LoginPage');
const HomePage = require('../../pages/HomePage');
const { TEST_CREDENTIALS } = require('../../data/testData');

// Selectors grounded in live page-source snapshots (LogIds 1_5 – 1_14)
const SEL = {
  filterAll:     '~All',
  filterApple:   '~Apple',
  filterSamsung: '~Samsung',
  filterGoogle:  '~Google',
  filterOnePlus: '~OnePlus',
  productCount:  'android=new UiSelector().textContains("Product(s) found")',
  searchField:   'android=new UiSelector().text("Search products...")',
};

// Expected counts verified from live session snapshots
const COUNTS = {
  all:     '23 Product(s) found',
  apple:   '7 Product(s) found',
  samsung: '7 Product(s) found',
  google:  '3 Product(s) found',
  onePlus: '6 Product(s) found',
  appleIphone12: '3 Product(s) found',
};

async function getProductCountText() {
  const el = await $(SEL.productCount);
  await el.waitForDisplayed({ timeout: 10000 });
  return el.getText();
}

// Scroll the filter bar left to reveal OnePlus (it starts off-screen at x=1024)
async function scrollFilterBarLeft() {
  await browser.performActions([{
    type: 'pointer',
    id: 'finger1',
    parameters: { pointerType: 'touch' },
    actions: [
      { type: 'pointerMove', duration: 0, x: 800, y: 567 },
      { type: 'pointerDown', button: 0 },
      { type: 'pointerMove', duration: 400, x: 400, y: 567 },
      { type: 'pointerUp', button: 0 }
    ]
  }]);
}

// Scroll the filter bar right to bring All back into view
async function scrollFilterBarRight() {
  await browser.performActions([{
    type: 'pointer',
    id: 'finger1',
    parameters: { pointerType: 'touch' },
    actions: [
      { type: 'pointerMove', duration: 0, x: 400, y: 567 },
      { type: 'pointerDown', button: 0 },
      { type: 'pointerMove', duration: 400, x: 800, y: 567 },
      { type: 'pointerUp', button: 0 }
    ]
  }]);
}

describe('BStackDemo - Category Filter', function () {
  this.timeout(180000);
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

    await loginPage.getAppTitle();
    await loginPage.login(TEST_CREDENTIALS.username, TEST_CREDENTIALS.password);
    await homePage.verifyHomePageLoaded();
    console.log('✓ Logged in and home screen loaded');
  });

  after(async function () {
    // Keep session alive for debugging
  });

  describe('Category Filter Bar', function () {

    it('TC-CF-01: All tab shows full product list (23 products)', async function () {
      // Ensure All tab is visible (scroll filter bar back to start if needed)
      await scrollFilterBarRight();
      const allTab = await $(SEL.filterAll);
      await allTab.waitForDisplayed({ timeout: 7000 });
      await allTab.click();

      const countText = await getProductCountText();
      assert.strictEqual(countText, COUNTS.all,
        `Expected "${COUNTS.all}" but got "${countText}"`);
      console.log(`✓ All tab: ${countText}`);
    });

    it('TC-CF-02: Apple tab filters list to 7 Apple products', async function () {
      await scrollFilterBarRight();
      const appleTab = await $(SEL.filterApple);
      await appleTab.waitForDisplayed({ timeout: 7000 });
      await appleTab.click();

      const countText = await getProductCountText();
      assert.strictEqual(countText, COUNTS.apple,
        `Expected "${COUNTS.apple}" but got "${countText}"`);

      // Verify first visible product belongs to Apple brand (content-desc: "iPhone 12, Apple, $799.00")
      const firstProduct = await $('android=new UiSelector().descriptionContains("Apple,")');
      await firstProduct.waitForDisplayed({ timeout: 7000 });
      assert.ok(await firstProduct.isDisplayed(), 'First product should be an Apple product');
      console.log(`✓ Apple tab: ${countText}`);
    });

    it('TC-CF-03: Samsung tab filters list to 7 Samsung products', async function () {
      await scrollFilterBarRight();
      const samsungTab = await $(SEL.filterSamsung);
      await samsungTab.waitForDisplayed({ timeout: 7000 });
      await samsungTab.click();

      const countText = await getProductCountText();
      assert.strictEqual(countText, COUNTS.samsung,
        `Expected "${COUNTS.samsung}" but got "${countText}"`);

      // Verify first visible product belongs to Samsung brand (content-desc: "Galaxy S20, Samsung, $999.00")
      const firstProduct = await $('android=new UiSelector().descriptionContains("Samsung,")');
      await firstProduct.waitForDisplayed({ timeout: 7000 });
      assert.ok(await firstProduct.isDisplayed(), 'First product should be a Samsung product');
      console.log(`✓ Samsung tab: ${countText}`);
    });

    it('TC-CF-04: Google tab filters list to 3 Google products', async function () {
      await scrollFilterBarRight();
      const googleTab = await $(SEL.filterGoogle);
      await googleTab.waitForDisplayed({ timeout: 7000 });
      await googleTab.click();

      const countText = await getProductCountText();
      assert.strictEqual(countText, COUNTS.google,
        `Expected "${COUNTS.google}" but got "${countText}"`);

      // Verify first visible product belongs to Google brand (content-desc: "Pixel 4, Google, $899.00")
      const firstProduct = await $('android=new UiSelector().descriptionContains("Google,")');
      await firstProduct.waitForDisplayed({ timeout: 7000 });
      assert.ok(await firstProduct.isDisplayed(), 'First product should be a Google product');
      console.log(`✓ Google tab: ${countText}`);
    });

    it('TC-CF-05: OnePlus tab filters list to 6 OnePlus products', async function () {
      // OnePlus starts off-screen; scroll filter bar left to reveal it
      await scrollFilterBarLeft();
      const onePlusTab = await $(SEL.filterOnePlus);
      await onePlusTab.waitForDisplayed({ timeout: 7000 });
      await onePlusTab.click();

      const countText = await getProductCountText();
      assert.strictEqual(countText, COUNTS.onePlus,
        `Expected "${COUNTS.onePlus}" but got "${countText}"`);

      // Verify first visible product belongs to OnePlus brand (content-desc: "OnePlus 8, OnePlus, $799.00")
      const firstProduct = await $('android=new UiSelector().descriptionContains("OnePlus,")');
      await firstProduct.waitForDisplayed({ timeout: 7000 });
      assert.ok(await firstProduct.isDisplayed(), 'First product should be an OnePlus product');
      console.log(`✓ OnePlus tab: ${countText}`);
    });

    it('TC-CF-06: Tapping All restores full product list after a category filter', async function () {
      // Start from Samsung filter
      await scrollFilterBarRight();
      const samsungTab = await $(SEL.filterSamsung);
      await samsungTab.waitForDisplayed({ timeout: 7000 });
      await samsungTab.click();

      const filteredCount = await getProductCountText();
      assert.strictEqual(filteredCount, COUNTS.samsung,
        `Samsung filter should show "${COUNTS.samsung}" but got "${filteredCount}"`);

      // Now tap All to restore
      const allTab = await $(SEL.filterAll);
      await allTab.waitForDisplayed({ timeout: 7000 });
      await allTab.click();

      const restoredCount = await getProductCountText();
      assert.strictEqual(restoredCount, COUNTS.all,
        `After tapping All, expected "${COUNTS.all}" but got "${restoredCount}"`);
      console.log(`✓ All tab restores full list: ${restoredCount}`);
    });

    it('TC-CF-07: Apple filter + search "iPhone 12" narrows results to 3 products', async function () {
      // Apply Apple filter first
      await scrollFilterBarRight();
      const appleTab = await $(SEL.filterApple);
      await appleTab.waitForDisplayed({ timeout: 7000 });
      await appleTab.click();

      const appleCount = await getProductCountText();
      assert.strictEqual(appleCount, COUNTS.apple,
        `Apple filter should show "${COUNTS.apple}" but got "${appleCount}"`);

      // Type search term while Apple filter is active
      const searchField = await $(SEL.searchField);
      await searchField.waitForDisplayed({ timeout: 7000 });
      await searchField.setValue('iPhone 12');

      const narrowedCount = await getProductCountText();
      assert.strictEqual(narrowedCount, COUNTS.appleIphone12,
        `Apple + "iPhone 12" search should show "${COUNTS.appleIphone12}" but got "${narrowedCount}"`);

      // Count assertion is sufficient — 3 products means only iPhone 12, 12 Pro, 12 Pro Max remain

      // Clean up: clear search field (after typing, field text is "iPhone 12" — observed in LogId 1_14_type)
      const searchFieldFilled = await $('android=new UiSelector().text("iPhone 12")');
      await searchFieldFilled.waitForDisplayed({ timeout: 5000 });
      await searchFieldFilled.clearValue();
      console.log(`✓ Apple + "iPhone 12" search: ${narrowedCount}`);
    });

  });
});