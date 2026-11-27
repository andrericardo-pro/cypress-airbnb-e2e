const { defineConfig } = require("cypress");

module.exports = defineConfig({
  projectId: 'vne3ff',
  e2e: {
    baseUrl: "https://www.airbnb.com.br",

    viewportWidth: 1366,
    viewportHeight: 768,

    defaultCommandTimeout: 20000,

    pageLoadTimeout: 180000,

    specPattern: [
      "cypress/e2e/home/home.cy.js",
      "cypress/e2e/search/search.cy.js",
      "cypress/e2e/search/calendar.cy.js"
    ],

    retries: {
      runMode: 2,
      openMode: 0
    },

    video: true,

    screenshotOnRunFailure: true
  }
});
