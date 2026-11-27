class HomePage {
    visit() {
        cy.visit('/');
        this.dismissCookieConsent();
        this.waitForSearchReady();
    }

    dismissCookieConsent() {
        const getConsentButton = ($body) => {
            const normalize = (text) => text.normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
            return [...$body.find('button')].find((button) =>
                normalize(button.innerText).includes('somente o necessário')
                    && button.getClientRects().length > 0
            );
        };

        cy.get('body', { timeout: 30000 })
            .should(($body) => {
                const consentButton = getConsentButton($body);
                const searchInputVisible = [...$body.find(
                    '[data-testid="structured-search-input-field-query"]'
                )].some((input) => {
                    const style = window.getComputedStyle(input);
                    return input.getClientRects().length > 0
                        && style.visibility !== 'hidden'
                        && style.display !== 'none'
                        && Number(style.opacity) > 0;
                });
                expect(Boolean(consentButton || searchInputVisible), 'consentimento ou busca pronta')
                    .to.be.true;
            })
            .then(($body) => {
                const consentButton = getConsentButton($body);
                if (consentButton) cy.wrap(consentButton).click();
            });
    }

    waitForSearchReady() {
        cy.get('[data-testid="structured-search-input-field-query"]', { timeout: 30000 })
            .should('be.visible');
        cy.get('[data-testid="big-search"] [aria-busy="true"]', { timeout: 30000 })
            .should('not.exist');
        cy.get('[aria-busy="true"]', { timeout: 30000 })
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
