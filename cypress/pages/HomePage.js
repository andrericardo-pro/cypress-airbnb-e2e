class HomePage {
    visit() {
        cy.visit('/');
        this.dismissCookieConsent();
        this.waitForSearchReady();
    }

    dismissCookieConsent() {
        // O banner aparece de forma assíncrona depois do primeiro carregamento.
        cy.contains('button', /^Somente o necessário$/i, { timeout: 20000 })
            .should('be.visible')
            .click();
    }

    waitForSearchReady() {
        cy.get('[data-testid="structured-search-input-field-query"]')
            .should('be.visible');
        cy.get('[data-testid="big-search"] [aria-busy="true"]')
            .should('not.exist');
    }

    validateHomePage() {
        cy.location('hostname').should('match', /(^|\.)airbnb\.com\.br$/);
        cy.get('main').should('exist');
        cy.get('body').should('be.visible').and('not.be.empty');
        cy.get('[data-testid="structured-search-input-field-query"]')
            .should('be.visible');
    }
}

export default HomePage;
