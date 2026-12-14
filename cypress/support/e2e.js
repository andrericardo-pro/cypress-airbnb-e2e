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
  let currentUrl;
  try {
    currentUrl = window.location.href;
  } catch (diagnosticError) {
    currentUrl = `unavailable: ${diagnosticError.message}`;
  }

  const diagnostics = {
    testTitle: runnable.titlePath().join(' -- '),
    currentUrl,
    baseUrl: Cypress.config('baseUrl'),
    errorName: error.name,
    errorMessage: error.message,
    stack: error.stack,
    command: Cypress.currentTest,
  };
  const serialized = JSON.stringify(diagnostics, null, 2);
  console.error(`[Cypress failure diagnostics]\n${serialized}`);
  Cypress.log({ name: 'failure diagnostics', message: serialized });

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
