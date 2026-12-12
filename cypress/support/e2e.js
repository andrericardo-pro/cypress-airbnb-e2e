// ***********************************************************
// This example support/e2e.js is processed and
// loaded automatically before your test files.
//
// This is a great place to put global configuration and
// behavior that modifies Cypress.
//
// You can change the location of this file or turn off
// automatically serving support files with the
// 'supportFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/configuration
// ***********************************************************

// Import commands.js using ES2015 syntax:
import './commands'

Cypress.on('fail', (error, runnable) => {
  const currentUrl = window.location.href;
  const testTitle = runnable.titlePath().join(' -- ');

  console.error('[Cypress failure diagnostics]', JSON.stringify({
    testTitle,
    currentUrl,
    baseUrl: Cypress.config('baseUrl'),
    errorName: error.name,
    errorMessage: error.message,
    stack: error.stack,
  }, null, 2));

  throw error;
});

Cypress.on('uncaught:exception', (error) => {
  console.error('[Cypress uncaught exception]', JSON.stringify({
    currentUrl: window.location.href,
    errorName: error.name,
    errorMessage: error.message,
    stack: error.stack,
  }, null, 2));
});
