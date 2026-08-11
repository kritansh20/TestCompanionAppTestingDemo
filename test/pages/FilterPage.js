class FilterPage {
  // Selectors
  get selectors() {
    return {
      // Filter/Sort button on product listing screen
      filterSortButton: 'android=new UiSelector().description("View filter and sort options")',
      // Sort options
      sortLowToHigh: 'android=new UiSelector().text("Price - Low to High")',
      sortHighToLow: 'android=new UiSelector().text("Price - High to Low")',
      sortNewestFirst: 'android=new UiSelector().text("Newest First")',
      // Category filter options
      categoryPhones: 'android=new UiSelector().text("Phones")',
      categoryTablets: 'android=new UiSelector().text("Tablets")',
      categoryWatches: 'android=new UiSelector().text("Watches")',
      categoryLaptops: 'android=new UiSelector().text("Laptops")',
      // Apply / Reset buttons inside filter panel
      applyFilterButton: 'android=new UiSelector().text("Apply")',
      resetFilterButton: 'android=new UiSelector().text("Reset")',
      // Product count on listing screen
      productCount: 'android=new UiSelector().textContains("Product(s) found")',
      // First product price (for sort order verification)
      firstProductPrice: 'android=new UiSelector().className("android.widget.TextView").instance(0)',
    };
  }

  // Element getters
  async getFilterSortButton() {
    const element = await $(this.selectors.filterSortButton);
    await element.waitForDisplayed({ timeout: 10000 });
    return element;
  }

  async getProductCount() {
    const element = await $(this.selectors.productCount);
    await element.waitForDisplayed({ timeout: 10000 });
    return element;
  }

  async getApplyFilterButton() {
    const element = await $(this.selectors.applyFilterButton);
    await element.waitForDisplayed({ timeout: 10000 });
    return element;
  }

  async getResetFilterButton() {
    const element = await $(this.selectors.resetFilterButton);
    await element.waitForDisplayed({ timeout: 10000 });
    return element;
  }

  // Actions
  async openFilterPanel() {
    const filterBtn = await this.getFilterSortButton();
    await filterBtn.click();
    // Wait for filter panel to appear by waiting for Apply button
    const applyBtn = await $(this.selectors.applyFilterButton);
    await applyBtn.waitForDisplayed({ timeout: 10000 });
  }

  async selectCategory(categoryName) {
    const selector = `android=new UiSelector().text("${categoryName}")`;
    const element = await $(selector);
    await element.waitForDisplayed({ timeout: 10000 });
    await element.click();
  }

  async selectSortOption(sortText) {
    const selector = `android=new UiSelector().text("${sortText}")`;
    const element = await $(selector);
    await element.waitForDisplayed({ timeout: 10000 });
    await element.click();
  }

  async applyFilter() {
    const applyBtn = await this.getApplyFilterButton();
    await applyBtn.click();
    // Wait for filter panel to close — product count becomes visible again
    const productCount = await $(this.selectors.productCount);
    await productCount.waitForDisplayed({ timeout: 10000 });
  }

  async resetFilter() {
    const resetBtn = await this.getResetFilterButton();
    await resetBtn.click();
    // Wait for filter panel to close — product count becomes visible again
    const productCount = await $(this.selectors.productCount);
    await productCount.waitForDisplayed({ timeout: 10000 });
  }

  async getProductCountText() {
    const productCount = await this.getProductCount();
    return await productCount.getText();
  }

  async getProductCountNumber() {
    const text = await this.getProductCountText();
    // e.g. "9 Product(s) found" -> 9
    const match = text.match(/^(\d+)/);
    return match ? parseInt(match[1], 10) : 0;
  }

  // Get all visible product prices as numbers for sort order verification
  async getVisibleProductPrices() {
    const priceElements = await $$('android=new UiSelector().resourceId("com.bstack.demo:id/tv_price")');
    const prices = [];
    for (const el of priceElements) {
      try {
        const text = await el.getText();
        // e.g. "$899.00" -> 899.00
        const num = parseFloat(text.replace(/[^0-9.]/g, ''));
        if (!isNaN(num)) prices.push(num);
      } catch (e) {}
    }
    return prices;
  }
}

module.exports = FilterPage;