const assert = require('assert');
const LoginPage = require('../../pages/LoginPage');
const HomePage = require('../../pages/HomePage');
const FilterPage = require('../../pages/FilterPage');
const { TEST_CREDENTIALS } = require('../../data/testData');

describe('BStackDemo - Filter and Sort', function() {
  let loginPage;
  let homePage;
  let filterPage;

  before(async function() {
    loginPage = new LoginPage();
    homePage = new HomePage();
    filterPage = new FilterPage();

    // Wait for app to load and login
    await loginPage.getAppTitle();
    await loginPage.enterUsername(TEST_CREDENTIALS.username);
    await loginPage.enterPassword(TEST_CREDENTIALS.password);
    await loginPage.clickLoginButton();
    await homePage.verifyHomePageLoaded();
    console.log('✓ Logged in and home page loaded');
  });

  describe('Filter by Category', function() {
    it('Should filter products by Phones category and verify product count changes', async function() {
      // Step 1: Get initial product count
      console.log('Step 1: Getting initial product count...');
      const initialCountText = await filterPage.getProductCountText();
      const initialCount = await filterPage.getProductCountNumber();
      assert.ok(initialCount > 0, 'Initial product count should be greater than 0');
      console.log(`✓ Initial product count: ${initialCountText}`);

      // Step 2: Open filter panel
      console.log('Step 2: Opening filter panel...');
      await filterPage.openFilterPanel();
      console.log('✓ Filter panel opened');

      // Step 3: Select "Phones" category
      console.log('Step 3: Selecting Phones category...');
      await filterPage.selectCategory('Phones');
      console.log('✓ Phones category selected');

      // Step 4: Apply the filter
      console.log('Step 4: Applying filter...');
      await filterPage.applyFilter();
      console.log('✓ Filter applied');

      // Step 5: Verify product count changed
      console.log('Step 5: Verifying product count changed...');
      const filteredCountText = await filterPage.getProductCountText();
      const filteredCount = await filterPage.getProductCountNumber();
      assert.ok(
        filteredCount !== initialCount,
        `Product count should change after filtering. Initial: ${initialCount}, Filtered: ${filteredCount}`
      );
      assert.ok(filteredCount > 0, 'Filtered product count should be greater than 0');
      console.log(`✓ Product count changed from ${initialCount} to ${filteredCount} after filtering by Phones`);

      // Step 6: Reset filter for next test
      console.log('Step 6: Resetting filter...');
      await filterPage.openFilterPanel();
      await filterPage.resetFilter();
      console.log('✓ Filter reset');
    });
  });

  describe('Sort Products', function() {
    it('Should sort products by Price Low to High and verify order changes', async function() {
      // Step 1: Open filter panel
      console.log('Step 1: Opening filter panel for sort...');
      await filterPage.openFilterPanel();
      console.log('✓ Filter panel opened');

      // Step 2: Select sort option "Price - Low to High"
      console.log('Step 2: Selecting Price - Low to High sort...');
      await filterPage.selectSortOption('Price - Low to High');
      console.log('✓ Sort option selected');

      // Step 3: Apply
      console.log('Step 3: Applying sort...');
      await filterPage.applyFilter();
      console.log('✓ Sort applied');

      // Step 4: Verify product count is still shown (products still listed)
      console.log('Step 4: Verifying products are still displayed after sort...');
      const countText = await filterPage.getProductCountText();
      assert.ok(
        countText.includes('Product(s) found'),
        'Product listing should still be displayed after sorting'
      );
      console.log(`✓ Products displayed after sort: ${countText}`);

      // Step 5: Verify prices are in ascending order
      console.log('Step 5: Verifying prices are in ascending order...');
      const prices = await filterPage.getVisibleProductPrices();
      if (prices.length >= 2) {
        for (let i = 0; i < prices.length - 1; i++) {
          assert.ok(
            prices[i] <= prices[i + 1],
            `Prices should be in ascending order. Got ${prices[i]} before ${prices[i + 1]}`
          );
        }
        console.log(`✓ Prices are in ascending order: ${prices.join(', ')}`);
      } else {
        console.log(`✓ Sort applied (${prices.length} price(s) visible on screen)`);
      }

      // Step 6: Reset sort for next test
      console.log('Step 6: Resetting sort...');
      await filterPage.openFilterPanel();
      await filterPage.resetFilter();
      console.log('✓ Sort reset');
    });
  });

  describe('Apply and Reset Filter', function() {
    it('Should apply a filter then reset it to verify all products return', async function() {
      // Step 1: Get initial (all) product count
      console.log('Step 1: Getting initial product count (all products)...');
      const initialCountText = await filterPage.getProductCountText();
      const initialCount = await filterPage.getProductCountNumber();
      assert.ok(initialCount > 0, 'Initial product count should be greater than 0');
      console.log(`✓ Initial product count: ${initialCountText}`);

      // Step 2: Open filter panel and apply a category filter
      console.log('Step 2: Applying Tablets category filter...');
      await filterPage.openFilterPanel();
      await filterPage.selectCategory('Tablets');
      await filterPage.applyFilter();
      console.log('✓ Tablets filter applied');

      // Step 3: Verify count changed
      console.log('Step 3: Verifying product count changed after filter...');
      const filteredCount = await filterPage.getProductCountNumber();
      assert.ok(
        filteredCount !== initialCount,
        `Product count should change after filtering. Initial: ${initialCount}, Filtered: ${filteredCount}`
      );
      console.log(`✓ Product count changed to ${filteredCount} after Tablets filter`);

      // Step 4: Open filter panel and reset
      console.log('Step 4: Opening filter panel and resetting...');
      await filterPage.openFilterPanel();
      await filterPage.resetFilter();
      console.log('✓ Filter reset');

      // Step 5: Verify all products are back
      console.log('Step 5: Verifying all products returned after reset...');
      const resetCountText = await filterPage.getProductCountText();
      const resetCount = await filterPage.getProductCountNumber();
      assert.strictEqual(
        resetCount,
        initialCount,
        `After reset, product count should return to ${initialCount} but got ${resetCount}`
      );
      console.log(`✓ All products returned after reset: ${resetCountText}`);

      console.log('\n✅ Filter apply and reset test completed successfully!');
    });
  });
});