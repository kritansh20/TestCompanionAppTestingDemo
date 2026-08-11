const assert = require('assert');
const LoginPage = require('../../pages/LoginPage');
const HomePage = require('../../pages/HomePage');
const { TEST_CREDENTIALS } = require('../../data/testData');

describe('BStackDemo - Add to Cart', function() {
  let loginPage;
  let homePage;

  before(async function() {
    // Initialize Page Objects
    loginPage = new LoginPage();
    homePage = new HomePage();
    
    // Wait for app to fully load
    await loginPage.getAppTitle();
  });

  describe('Add Product to Cart', function() {
    it('Should successfully add a product to cart', async function() {
      // Step 1: Login to the application
      console.log('Step 1: Logging in to BStackDemo...');
      await loginPage.enterUsername(TEST_CREDENTIALS.username);
      await loginPage.enterPassword(TEST_CREDENTIALS.password);
      await loginPage.clickLoginButton();
      
      await homePage.verifyHomePageLoaded();
      console.log('✓ User logged in successfully');

      // Step 2: Verify product listing is displayed
      console.log('Step 2: Verifying product listing...');
      const productCountText = await homePage.getProductCountText();
      assert.ok(productCountText.includes('Product(s) found'), 'Product listing should be displayed');
      console.log(`✓ Product listing displayed: ${productCountText}`);

      // Step 3: Add first product (iPhone 12) to cart
      console.log('Step 3: Adding iPhone 12 to cart...');
      await homePage.addProductToCart('iPhone 12');
      console.log('✓ Clicked add to cart button');

      // Step 4: Verify success dialog appears
      console.log('Step 4: Verifying success dialog...');
      const successDialog = await $('android=new UiSelector().resourceId("android:id/message")');
      await successDialog.waitForDisplayed({ timeout: 10000 });
      const dialogText = await successDialog.getText();
      assert.strictEqual(dialogText, 'Added to cart!', 'Success message should be displayed');
      console.log('✓ Success dialog displayed: "Added to cart!"');

      // Step 5: Dismiss the success dialog
      console.log('Step 5: Dismissing success dialog...');
      const okButton = await $('android=new UiSelector().resourceId("android:id/button1")');
      await okButton.waitForDisplayed({ timeout: 5000 });
      await okButton.click();
      console.log('✓ Success dialog dismissed');

      // Step 6: Verify cart badge shows item count
      console.log('Step 6: Verifying cart badge shows item count...');
      const cartBadge = await $('android=new UiSelector().descriptionContains(", 1").childSelector(new UiSelector().text("1"))');
      await cartBadge.waitForDisplayed({ timeout: 10000 });
      const badgeText = await cartBadge.getText();
      assert.strictEqual(badgeText, '1', 'Cart badge should show 1 item');
      console.log('✓ Cart badge shows: 1 item');

      console.log('\n✅ Test completed successfully! Product added to cart.');
    });

    it('Should add multiple products to cart and show correct badge count', async function() {
      // Step 1: Add first product (iPhone 12) to cart
      console.log('Step 1: Adding iPhone 12 to cart...');
      await homePage.addProductToCart('iPhone 12');

      const successDialog1 = await $('android=new UiSelector().resourceId("android:id/message")');
      await successDialog1.waitForDisplayed({ timeout: 10000 });
      const dialogText1 = await successDialog1.getText();
      assert.strictEqual(dialogText1, 'Added to cart!', 'Success message should be displayed for first product');

      const okButton1 = await $('android=new UiSelector().resourceId("android:id/button1")');
      await okButton1.waitForDisplayed({ timeout: 5000 });
      await okButton1.click();
      console.log('✓ iPhone 12 added to cart');

      // Step 2: Add second product (iPhone 12 Pro) to cart
      console.log('Step 2: Adding iPhone 12 Pro to cart...');
      await homePage.addProductToCart('iPhone 12 Pro');

      const successDialog2 = await $('android=new UiSelector().resourceId("android:id/message")');
      await successDialog2.waitForDisplayed({ timeout: 10000 });
      const dialogText2 = await successDialog2.getText();
      assert.strictEqual(dialogText2, 'Added to cart!', 'Success message should be displayed for second product');

      const okButton2 = await $('android=new UiSelector().resourceId("android:id/button1")');
      await okButton2.waitForDisplayed({ timeout: 5000 });
      await okButton2.click();
      console.log('✓ iPhone 12 Pro added to cart');

      // Step 3: Verify cart badge shows 2 items
      console.log('Step 3: Verifying cart badge shows 2 items...');
      const cartBadge = await $('android=new UiSelector().descriptionContains(", 2").childSelector(new UiSelector().text("2"))');
      await cartBadge.waitForDisplayed({ timeout: 10000 });
      const badgeText = await cartBadge.getText();
      assert.strictEqual(badgeText, '2', 'Cart badge should show 2 items after adding two products');
      console.log('✓ Cart badge shows: 2 items');

      console.log('\n✅ Test completed successfully! Multiple products added to cart.');
    });
  });
});