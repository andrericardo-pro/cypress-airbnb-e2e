class HomePage {
    visit() {
        cy.visit('/');
        this.dismissCookieConsent();
        this.waitForSearchReady();
        this.dismissCookieConsent();
    }

    dismissCookieConsent() {
        const getConsentButton = ($body) => {
            const normalize = (text) => text.normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
            const isVisible = (element) => {
                for (let current = element; current && current !== $body[0]; current = current.parentElement) {
                    const style = window.getComputedStyle(current);
                    if (style.display === 'none' || style.visibility === 'hidden'
                        || Number(style.opacity) === 0) return false;
                }
                return element.getClientRects().length > 0;
            };
            return [...$body.find('button')].find((button) =>
                normalize(button.innerText || button.textContent || '').includes('somente o necessario')
                    && isVisible(button)
            );
        };

        let pageReadySince;
        cy.get('body', { timeout: 30000 })
            .should(($body) => {
                const consentButton = getConsentButton($body);
                if (consentButton) {
                    pageReadySince = undefined;
                    return;
                }
                if (pageReadySince === undefined) pageReadySince = Date.now();
                expect(Date.now() - pageReadySince, 'página estável sem modal tardio')
                    .to.be.at.least(2000);
            })
            .then(($body) => {
                const consentButton = getConsentButton($body);
                if (consentButton) {
                    // Use the Cypress interaction so the site's delegated
                    // pointer/click handlers process the consent choice.
                    cy.wrap(consentButton).click();
                    cy.get('body').should(($currentBody) => {
                        expect(getConsentButton($currentBody), 'botão de consentimento visível')
                            .not.to.exist;
                    });
                }
            });
    }

    waitForSearchReady() {
        const searchInput = '[data-testid="structured-search-input-field-query"]';
        cy.get('body').then(($body) => {
            const inputVisible = [...$body.find(searchInput)]
                .some((input) => Cypress.$(input).is(':visible'));
            if (inputVisible) return;

            const searchControl = [...$body.find('[role="button"], button')].find((element) => {
                const label = `${element.getAttribute('aria-label') || ''} `
                    + `${element.innerText || element.textContent || ''}`;
                return Cypress.$(element).is(':visible')
                    && /inicie sua busca/i.test(label);
            });
            if (searchControl) searchControl.click();
        });
        cy.get(searchInput, { timeout: 30000 })
            .should('be.visible');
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
