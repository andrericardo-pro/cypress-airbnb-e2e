
describe('Airbnb - Search Components Inspection', () => {

    beforeEach(() => {
        homePage.visit();
    });

    it('INSPECT - Should inspect current search DOM', () => {

        cy.visit('/');

        cy.get('[data-testid="big-search"]')
            .should('exist')
            .within(() => {

                cy.get('[aria-label]').then(($elements) => {

                    const elements = [...$elements].map((element) => ({
                        tag: element.tagName,
                        ariaLabel: element.getAttribute('aria-label'),
                        testId: element.getAttribute('data-testid'),
                        role: element.getAttribute('role'),
                        text: element.innerText.trim().substring(0, 100)
                    }));

                    console.table(elements);

                });

                cy.get('[data-testid]').then(($elements) => {

                    const elements = [...$elements].map((element) => ({
                        tag: element.tagName,
                        testId: element.getAttribute('data-testid'),
                        ariaLabel: element.getAttribute('aria-label'),
                        text: element.innerText.trim().substring(0, 100)
                    }));

                    console.table(elements);

                });

            });

    });

});
