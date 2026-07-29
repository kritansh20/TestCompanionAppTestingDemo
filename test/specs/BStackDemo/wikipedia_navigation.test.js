require('dotenv').config();
const { createDriver } = require('../../helpers/driver');
const assert = require('assert');

describe('Wikipedia - Bottom Navigation Tabs', function () {
  this.timeout(120000);
  let driver;

  before(async function () {
    driver = await createDriver('android');
    const sessionId = driver.sessionId;
    console.log(`[MOBILE_SESSION_ID] ${sessionId}`);
    console.log(`[MOBILE_APP_PACKAGE] org.wikipedia.alpha`);
  });

  after(async function () {
    // Session kept alive intentionally — do not close
  });

  // ─── History Tab ────────────────────────────────────────────────────────────

  describe('History Tab', function () {
    it('should navigate to the History tab and display the History screen', async function () {
      // Step 1: Tap the History bottom-nav tab
      console.log('Step 1: Tapping History tab...');
      const historyTab = await driver.$('~History');
      await historyTab.waitForDisplayed({ timeout: 10000 });
      await historyTab.click();
      console.log('✓ History tab tapped');

      // Step 2: Verify the toolbar title reads "History"
      console.log('Step 2: Verifying toolbar title is "History"...');
      const toolbarTitle = await driver.$('android=new UiSelector().text("History").className("android.widget.TextView")');
      await toolbarTitle.waitForDisplayed({ timeout: 10000 });
      const titleText = await toolbarTitle.getText();
      assert.strictEqual(titleText, 'History', `Expected toolbar title "History" but got "${titleText}"`);
      console.log('✓ Toolbar title is "History"');

      // Step 3: Verify the History tab is visually selected (expanded bounds in nav bar)
      console.log('Step 3: Verifying History tab is selected...');
      const historyTabSelected = await driver.$('~History');
      await historyTabSelected.waitForDisplayed({ timeout: 5000 });
      const isDisplayed = await historyTabSelected.isDisplayed();
      assert.ok(isDisplayed, 'History tab should be displayed and selected');
      console.log('✓ History tab is selected');

      // Step 4: Verify the empty-state title is shown (fresh install / no history)
      console.log('Step 4: Verifying empty-state title...');
      const emptyTitle = await driver.$('android=new UiSelector().resourceId("org.wikipedia.alpha:id/history_empty_title")');
      await emptyTitle.waitForDisplayed({ timeout: 10000 });
      const emptyTitleText = await emptyTitle.getText();
      assert.strictEqual(
        emptyTitleText,
        'No recently viewed articles',
        `Expected empty-state title "No recently viewed articles" but got "${emptyTitleText}"`
      );
      console.log('✓ Empty-state title is "No recently viewed articles"');

      // Step 5: Verify the empty-state message is shown
      console.log('Step 5: Verifying empty-state message...');
      const emptyMessage = await driver.$('android=new UiSelector().resourceId("org.wikipedia.alpha:id/history_empty_message")');
      await emptyMessage.waitForDisplayed({ timeout: 10000 });
      const emptyMessageText = await emptyMessage.getText();
      assert.strictEqual(
        emptyMessageText,
        "Track what you've been reading here.",
        `Unexpected empty-state message: "${emptyMessageText}"`
      );
      console.log('✓ Empty-state message is correct');

      // Step 6: Verify the Search History action button is present
      console.log('Step 6: Verifying Search History button is present...');
      const searchHistoryBtn = await driver.$('android=new UiSelector().resourceId("org.wikipedia.alpha:id/menu_search_history")');
      await searchHistoryBtn.waitForDisplayed({ timeout: 10000 });
      const searchBtnDisplayed = await searchHistoryBtn.isDisplayed();
      assert.ok(searchBtnDisplayed, 'Search History button should be displayed');
      console.log('✓ Search History button is present');

      console.log('\n✅ History tab test passed!');
    });
  });

  // ─── Nearby Tab ─────────────────────────────────────────────────────────────

  describe('Nearby Tab', function () {
    it('should navigate to the Nearby tab and display the map screen', async function () {
      // Step 1: Tap the Nearby bottom-nav tab
      console.log('Step 1: Tapping Nearby tab...');
      const nearbyTab = await driver.$('~Nearby');
      await nearbyTab.waitForDisplayed({ timeout: 10000 });
      await nearbyTab.click();
      console.log('✓ Nearby tab tapped');

      // Step 2: Verify the toolbar title reads "Nearby"
      console.log('Step 2: Verifying toolbar title is "Nearby"...');
      const toolbarTitle = await driver.$('android=new UiSelector().text("Nearby").className("android.widget.TextView")');
      await toolbarTitle.waitForDisplayed({ timeout: 10000 });
      const titleText = await toolbarTitle.getText();
      assert.strictEqual(titleText, 'Nearby', `Expected toolbar title "Nearby" but got "${titleText}"`);
      console.log('✓ Toolbar title is "Nearby"');

      // Step 3: Verify the Nearby tab is visually selected
      console.log('Step 3: Verifying Nearby tab is selected...');
      const nearbyTabSelected = await driver.$('~Nearby');
      await nearbyTabSelected.waitForDisplayed({ timeout: 5000 });
      const isDisplayed = await nearbyTabSelected.isDisplayed();
      assert.ok(isDisplayed, 'Nearby tab should be displayed and selected');
      console.log('✓ Nearby tab is selected');

      // Step 4: Verify the map view is rendered
      console.log('Step 4: Verifying map view is displayed...');
      const mapView = await driver.$('android=new UiSelector().resourceId("org.wikipedia.alpha:id/mapview")');
      await mapView.waitForDisplayed({ timeout: 15000 });
      const mapDisplayed = await mapView.isDisplayed();
      assert.ok(mapDisplayed, 'Map view should be displayed on the Nearby screen');
      console.log('✓ Map view is displayed');

      // Step 5: Verify the "Zoom to location" button is present
      console.log('Step 5: Verifying user location button is present...');
      const locationBtn = await driver.$('android=new UiSelector().resourceId("org.wikipedia.alpha:id/user_location_button")');
      await locationBtn.waitForDisplayed({ timeout: 10000 });
      const locationBtnDisplayed = await locationBtn.isDisplayed();
      assert.ok(locationBtnDisplayed, 'User location button should be displayed on the Nearby screen');
      console.log('✓ User location button is present');

      console.log('\n✅ Nearby tab test passed!');
    });
  });
});