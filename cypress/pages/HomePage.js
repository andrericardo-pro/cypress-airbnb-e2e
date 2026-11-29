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

        let searchReadySince;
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
                if (consentButton) return;
                if (!searchInputVisible) {
                    searchReadySince = undefined;
                    expect(searchInputVisible, 'busca pronta').to.be.true;
                    return;
                }
                if (searchReadySince === undefined) searchReadySince = Date.now();
                expect(Date.now() - searchReadySince, 'busca pronta sem modal tardio')
                    .to.be.at.least(2000);
            })
            .then(($body) => {
                const consentButton = getConsentButton($body);
                if (consentButton) {
                    cy.wrap(consentButton).click({ force: true });
                    cy.get('body').should(($currentBody) => {
                        expect(getConsentButton($currentBody), 'botão de consentimento visível')
                            .not.to.exist;
                    });
                }
            });
    }

    waitForSearchReady() {
        cy.get('[data-testid="structured-search-input-field-query"]', { timeout: 30000 })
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
