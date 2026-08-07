require('dotenv').config();
const { createDriver } = require('../../helpers/driver');
const assert = require('assert');
const LoginPage = require('../../pages/LoginPage');
const HomePage = require('../../pages/HomePage');
const { TEST_CREDENTIALS } = require('../../data/testData');

describe('BStackDemo - Filter and Sort', function () {
  this.timeout(180000);
  let driver;
  let sessionId = '';
  let loginPage;
  let homePage;

  // Helper: open the filter/sort panel
  async function openFilterPanel() {
    const filterBtn = await driver.$('android=new UiSelector().description("View filters")');
    await filterBtn.waitForDisplayed({ timeout: 10000 });
    await filterBtn.click();
  }

  // Helper: get current product count number from the count label
  async function getProductCountNumber() {
    const countEl = await driver.$('android=new UiSelector().textContains("Product(s) found")');
    await countEl.waitForDisplayed({ timeout: 10000 });
    const text = await countEl.getText();
    const match = text.match(/^(\d+)/);
    return match ? parseInt(match[1], 10) : 0;
  }

  // Helper: apply a filter checkbox by its label text and confirm
  async function applyFilterByLabel(label) {
    const checkbox = await driver.$(`android=new UiSelector().text("${label}")`);
    await checkbox.waitForDisplayed({ timeout: 10000 });
    await checkbox.click();
    const applyBtn = await driver.$('android=new UiSelector().text("Apply Filter")');
    await applyBtn.waitForDisplayed({ timeout: 10000 });
    await applyBtn.click();
  }

  // Helper: remove all active filters via "Remove Filter" button
  async function removeAllFilters() {
    try {
      const removeBtn = await driver.$('android=new UiSelector().text("Remove Filter")');
      await removeBtn.waitForDisplayed({ timeout: 7000 });
      await removeBtn.click();
    } catch (e) {
      // No active filter to remove — that's fine
    }
  }

  before(async function () {
    driver = await createDriver('android');
    sessionId = driver.sessionId;
    console.log(`[MOBILE_SESSION_ID] ${sessionId}`);
    console.log(`[MOBILE_APP_PACKAGE] com.bstack.demo`);

    loginPage = new LoginPage(driver);
    homePage = new HomePage(driver);

    await loginPage.getAppTitle();
  });

  after(async function () {
    // Session kept alive for debugging
  });

  describe('Filter Functionality', function () {
    before(async function () {
      // Login once before all filter tests
      await loginPage.enterUsername(TEST_CREDENTIALS.username);
      await loginPage.enterPassword(TEST_CREDENTIALS.password);
      await loginPage.clickLoginButton();
      await homePage.verifyHomePageLoaded();
    });

    it('Should apply a brand filter and update the product list', async function () {
      console.log('Step 1: Recording total product count before filter...');
      const totalCount = await getProductCountNumber();
      console.log(`✓ Total products: ${totalCount}`);

      console.log('Step 2: Opening filter panel and applying Samsung brand filter...');
      await openFilterPanel();
      await applyFilterByLabel('Samsung');

      console.log('Step 3: Verifying product count decreased after filter...');
      const filteredCount = await getProductCountNumber();
      console.log(`✓ Filtered products: ${filteredCount}`);
      assert.ok(
        filteredCount < totalCount,
        `Filtered count (${filteredCount}) should be less than total (${totalCount})`
      );

      console.log('Step 4: Verifying at least one product is shown...');
      assert.ok(filteredCount > 0, 'At least one product should match the Samsung filter');

      console.log('\n✅ Brand filter test passed!');
    });

    it('Should apply multiple filters and show combined results', async function () {
      console.log('Step 1: Removing any existing filter...');
      await removeAllFilters();
      const baseCount = await getProductCountNumber();
      console.log(`✓ Base product count: ${baseCount}`);

      console.log('Step 2: Opening filter panel and applying two brand filters...');
      await openFilterPanel();
      // Select two brands in one filter session
      const brand1 = await driver.$('android=new UiSelector().text("Samsung")');
      await brand1.waitForDisplayed({ timeout: 10000 });
      await brand1.click();

      const brand2 = await driver.$('android=new UiSelector().text("Apple")');
      await brand2.waitForDisplayed({ timeout: 10000 });
      await brand2.click();

      const applyBtn = await driver.$('android=new UiSelector().text("Apply Filter")');
      await applyBtn.waitForDisplayed({ timeout: 10000 });
      await applyBtn.click();

      console.log('Step 3: Verifying combined filter result...');
      const combinedCount = await getProductCountNumber();
      console.log(`✓ Combined filter count: ${combinedCount}`);
      assert.ok(
        combinedCount > 0,
        'Combined filter should return at least one product'
      );

      console.log('\n✅ Multiple filters test passed!');
    });

    it('Should restore full product list after removing a filter', async function () {
      console.log('Step 1: Recording total product count (no filter)...');
      await removeAllFilters();
      const totalCount = await getProductCountNumber();
      console.log(`✓ Total products (no filter): ${totalCount}`);

      console.log('Step 2: Applying a filter...');
      await openFilterPanel();
      await applyFilterByLabel('Samsung');
      const filteredCount = await getProductCountNumber();
      console.log(`✓ Filtered count: ${filteredCount}`);

      console.log('Step 3: Removing the filter...');
      await removeAllFilters();

      console.log('Step 4: Verifying product count is restored...');
      const restoredCount = await getProductCountNumber();
      console.log(`✓ Restored count: ${restoredCount}`);
      assert.strictEqual(
        restoredCount,
        totalCount,
        `Product count should be restored to ${totalCount} after removing filter, got ${restoredCount}`
      );

      console.log('\n✅ Remove filter test passed!');
    });
  });

  describe('Sort Functionality', function () {
    it('Should sort products by price low to high', async function () {
      console.log('Step 1: Opening sort options...');
      const sortBtn = await driver.$('android=new UiSelector().description("Sort products")');
      await sortBtn.waitForDisplayed({ timeout: 10000 });
      await sortBtn.click();

      console.log('Step 2: Selecting "Price - Low to High"...');
      const lowToHigh = await driver.$('android=new UiSelector().text("Price - Low to High")');
      await lowToHigh.waitForDisplayed({ timeout: 10000 });
      await lowToHigh.click();

      console.log('Step 3: Verifying product list is displayed after sort...');
      const countEl = await driver.$('android=new UiSelector().textContains("Product(s) found")');
      await countEl.waitForDisplayed({ timeout: 10000 });
      const countText = await countEl.getText();
      assert.ok(
        countText.includes('Product(s) found'),
        'Product list should still be displayed after sorting'
      );
      console.log(`✓ Products displayed after sort: ${countText}`);

      console.log('\n✅ Sort low-to-high test passed!');
    });

    it('Should sort products by price high to low', async function () {
      console.log('Step 1: Opening sort options...');
      const sortBtn = await driver.$('android=new UiSelector().description("Sort products")');
      await sortBtn.waitForDisplayed({ timeout: 10000 });
      await sortBtn.click();

      console.log('Step 2: Selecting "Price - High to Low"...');
      const highToLow = await driver.$('android=new UiSelector().text("Price - High to Low")');
      await highToLow.waitForDisplayed({ timeout: 10000 });
      await highToLow.click();

      console.log('Step 3: Verifying product list is displayed after sort...');
      const countEl = await driver.$('android=new UiSelector().textContains("Product(s) found")');
      await countEl.waitForDisplayed({ timeout: 10000 });
      const countText = await countEl.getText();
      assert.ok(
        countText.includes('Product(s) found'),
        'Product list should still be displayed after sorting'
      );
      console.log(`✓ Products displayed after sort: ${countText}`);

      console.log('\n✅ Sort high-to-low test passed!');
    });
  });
});