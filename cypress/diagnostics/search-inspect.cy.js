
describe('Airbnb - Search Components', () => {

    beforeEach(() => {
        cy.visit('/');
    });

    it('INSPECT - Calendar', () => {

        cy.get('[data-testid="big-search"] [aria-label="Quando"][role="button"]')
            .should('be.visible')
            .click();

        cy.get('body').should('be.visible');

        cy.get('[data-testid]').then(($elements) => {

            const elements = [...$elements].map((element) => ({
                tag: element.tagName,
                testId: element.getAttribute('data-testid'),
                ariaLabel: element.getAttribute('aria-label'),
                text: element.innerText.trim().substring(0, 100)
            }));

            console.table(elements);

        });

        cy.get('[aria-label]').then(($elements) => {

            const elements = [...$elements].map((element) => ({
                tag: element.tagName,
                ariaLabel: element.getAttribute('aria-label'),
                role: element.getAttribute('role'),
                text: element.innerText.trim().substring(0, 100)
            }));

            console.table(elements);

        });

    });

    it('INSPECT - Guests', () => {

        cy.get('[data-testid="big-search"] [aria-label="Quem"][role="button"]')
            .should('be.visible')
            .click();

        cy.get('body').should('be.visible');

        cy.get('[data-testid]').then(($elements) => {

            const elements = [...$elements].map((element) => ({
                tag: element.tagName,
                testId: element.getAttribute('data-testid'),
                ariaLabel: element.getAttribute('aria-label'),
                text: element.innerText.trim().substring(0, 100)
            }));

            console.table(elements);

        });

        cy.get('[aria-label]').then(($elements) => {

            const elements = [...$elements].map((element) => ({
                tag: element.tagName,
                ariaLabel: element.getAttribute('aria-label'),
                role: element.getAttribute('role'),
                text: element.innerText.trim().substring(0, 100)
            }));

            console.table(elements);

        });

    });

});
