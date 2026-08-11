const assert = require('assert');
const LoginPage = require('../../pages/LoginPage');
const HomePage = require('../../pages/HomePage');
const { TEST_CREDENTIALS } = require('../../data/testData');

describe('BStackDemo - Filter Functionality', function() {
  let loginPage;
  let homePage;

  before(async function() {
    loginPage = new LoginPage();
    homePage = new HomePage();
    await loginPage.getAppTitle();

    // Login once before all filter tests
    await loginPage.enterUsername(TEST_CREDENTIALS.username);
    await loginPage.enterPassword(TEST_CREDENTIALS.password);
    await loginPage.clickLoginButton();
    await homePage.verifyHomePageLoaded();
  });

  describe('Brand Filter Tabs', function() {
    it('Should show all 23 products when "All" filter is selected', async function() {
      await homePage.clickFilterAll();

      const countText = await homePage.getProductCountText();
      assert.ok(countText.includes('Product(s) found'), 'Product count label should be visible');
      assert.strictEqual(countText, '23 Product(s) found', 'All filter should show 23 products');
    });

    it('Should filter products by Apple brand and show 7 products', async function() {
      await homePage.clickFilter('Apple');

      const countText = await homePage.getProductCountText();
      assert.ok(countText.includes('Product(s) found'), 'Product count label should be visible after filtering');
      assert.strictEqual(countText, '7 Product(s) found', 'Apple filter should show 7 products');
    });

    it('Should reset to all products when "All" filter is selected after Apple filter', async function() {
      await homePage.clickFilterAll();

      const countText = await homePage.getProductCountText();
      assert.strictEqual(countText, '23 Product(s) found', 'Resetting to All should restore 23 products');
    });

    it('Should filter products by Samsung brand', async function() {
      await homePage.clickFilter('Samsung');

      const countText = await homePage.getProductCountText();
      assert.ok(countText.includes('Product(s) found'), 'Product count label should be visible after Samsung filter');
      const count = parseInt(countText.split(' ')[0], 10);
      assert.ok(count > 0 && count < 23, `Samsung filter should show fewer than 23 products, got: ${countText}`);
    });

    it('Should filter products by Google brand', async function() {
      await homePage.clickFilter('Google');

      const countText = await homePage.getProductCountText();
      assert.ok(countText.includes('Product(s) found'), 'Product count label should be visible after Google filter');
      const count = parseInt(countText.split(' ')[0], 10);
      assert.ok(count > 0 && count < 23, `Google filter should show fewer than 23 products, got: ${countText}`);
    });
  });
});