require('dotenv').config({ quiet: true });

exports.config = {
  user: process.env.BROWSERSTACK_USERNAME,
  key: process.env.BROWSERSTACK_ACCESS_KEY,

  hostname: 'hub.browserstack.com',
  port: 443,
  protocol: 'https',
  path: '/wd/hub',

  services: [
    [
      'browserstack',
      {
        buildIdentifier: '${BUILD_NUMBER}',
        browserstackLocal: false,
      }
    ]
  ],

  capabilities: [
    {
      platformName: 'Android',
      'appium:deviceName': 'Samsung Galaxy S23',
      'appium:platformVersion': '13.0',
      'appium:app': 'bs://b43c923d4a9f5c63ac14b057cd5994b08c0e2659',
      'appium:automationName': 'UiAutomator2',
      'bstack:options': {
        projectName: 'Test Companion App Testing',
        buildName: 'Test Companion App Test Build',
        sessionName: 'BStackDemo Tests',
        debug: true,
        networkLogs: true,
        userName: process.env.BROWSERSTACK_USERNAME,
        accessKey: process.env.BROWSERSTACK_ACCESS_KEY,
      }
    }
  ],

  specs: ['./test/specs/**/*.js'],
  exclude: [],

  logLevel: 'warn',
  bail: 0,
  baseUrl: '',
  waitforTimeout: 10000,
  connectionRetryTimeout: 120000,
  connectionRetryCount: 3,

  framework: 'mocha',
  reporters: ['spec'],

  mochaOpts: {
    ui: 'bdd',
    timeout: 120000,
  },

  // Hooks
  beforeSession: function (config, capabilities, specs) {
    console.log('Starting WebDriverIO session...');
  },

  before: function (capabilities, specs) {
    console.log('Test session started');
  },

  afterTest: async function(test, context, { error, result, duration, passed, retries }) {
    if (error) {
      await browser.takeScreenshot();
    }
  },

  after: function (result, capabilities, specs) {
    console.log('Test session completed');
  },
};