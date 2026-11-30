const { defineConfig } = require("cypress");

module.exports = defineConfig({
  projectId: 'vne3ff',
  defaultBrowser: 'chrome',
  e2e: {
    baseUrl: "https://www.airbnb.com.br",

    viewportWidth: 1366,
    viewportHeight: 768,

    defaultCommandTimeout: 20000,

    pageLoadTimeout: 180000,

    retries: {
      runMode: 2,
      openMode: 0
    },

    video: true,

    screenshotOnRunFailure: true
  }
});
