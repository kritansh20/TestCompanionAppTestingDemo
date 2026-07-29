const assert = require('assert');

describe('Wikipedia - My Lists Tab', function () {
  this.timeout(120000);

  before(async function () {
    // Navigate to My Lists tab before all tests
    const myListsTab = await $('~My lists');
    await myListsTab.waitForDisplayed({ timeout: 10000 });
    await myListsTab.click();

    // Wait for the My Lists screen to load by waiting for the empty container
    const emptyContainer = await $('android=new UiSelector().resourceId("org.wikipedia.alpha:id/empty_container")');
    await emptyContainer.waitForDisplayed({ timeout: 10000 });
  });

  describe('Navigation', function () {
    it('should navigate to My Lists tab from bottom navigation', async function () {
      const myListsTab = await $('~My lists');
      await myListsTab.waitForDisplayed({ timeout: 5000 });
      const isDisplayed = await myListsTab.isDisplayed();
      assert.ok(isDisplayed, 'My Lists tab should be visible in the bottom navigation bar');
    });

    it('should display "My lists" as the screen title in the toolbar', async function () {
      // Toolbar title: TextView text="My lists" observed in snapshot log 2_2_click
      const toolbarTitle = await $('android=new UiSelector().text("My lists").className("android.widget.TextView")');
      await toolbarTitle.waitForDisplayed({ timeout: 5000 });
      const titleText = await toolbarTitle.getText();
      assert.strictEqual(titleText, 'My lists', 'Toolbar title should be "My lists"');
    });
  });

  describe('Empty State', function () {
    it('should display the empty state title "No reading lists yet"', async function () {
      const emptyTitle = await $('android=new UiSelector().resourceId("org.wikipedia.alpha:id/empty_title")');
      await emptyTitle.waitForDisplayed({ timeout: 5000 });
      const titleText = await emptyTitle.getText();
      assert.strictEqual(titleText, 'No reading lists yet', 'Empty state title should be "No reading lists yet"');
    });

    it('should display the empty state message about saving articles', async function () {
      const emptyMessage = await $('android=new UiSelector().resourceId("org.wikipedia.alpha:id/empty_message")');
      await emptyMessage.waitForDisplayed({ timeout: 5000 });
      const messageText = await emptyMessage.getText();
      assert.ok(
        messageText.includes('Save articles to reading lists'),
        `Empty state message should mention saving articles. Got: "${messageText}"`
      );
    });

    it('should display the empty state illustration image', async function () {
      const emptyImage = await $('android=new UiSelector().resourceId("org.wikipedia.alpha:id/empty_image")');
      await emptyImage.waitForDisplayed({ timeout: 5000 });
      const isDisplayed = await emptyImage.isDisplayed();
      assert.ok(isDisplayed, 'Empty state illustration image should be visible');
    });
  });

  describe('Toolbar UI Elements', function () {
    it('should display the Search icon in the toolbar', async function () {
      // content-desc:"Search Wikipedia" observed in snapshot log 2_2_click
      const searchIcon = await $('~Search Wikipedia');
      await searchIcon.waitForDisplayed({ timeout: 5000 });
      const isDisplayed = await searchIcon.isDisplayed();
      assert.ok(isDisplayed, 'Search icon should be visible in the My Lists toolbar');
    });

    it('should display the Sort icon in the toolbar', async function () {
      // content-desc:"Sort" observed in snapshot log 2_2_click
      const sortIcon = await $('~Sort');
      await sortIcon.waitForDisplayed({ timeout: 5000 });
      const isDisplayed = await sortIcon.isDisplayed();
      assert.ok(isDisplayed, 'Sort icon should be visible in the My Lists toolbar');
    });
  });

  describe('Bottom Navigation Bar', function () {
    it('should display all four bottom navigation tabs', async function () {
      const exploreTab = await $('~Explore');
      const myListsTab = await $('~My lists');
      const historyTab = await $('~History');
      const nearbyTab = await $('~Nearby');

      await exploreTab.waitForDisplayed({ timeout: 5000 });
      await myListsTab.waitForDisplayed({ timeout: 5000 });
      await historyTab.waitForDisplayed({ timeout: 5000 });
      await nearbyTab.waitForDisplayed({ timeout: 5000 });

      assert.ok(await exploreTab.isDisplayed(), 'Explore tab should be visible');
      assert.ok(await myListsTab.isDisplayed(), 'My lists tab should be visible');
      assert.ok(await historyTab.isDisplayed(), 'History tab should be visible');
      assert.ok(await nearbyTab.isDisplayed(), 'Nearby tab should be visible');
    });
  });
});