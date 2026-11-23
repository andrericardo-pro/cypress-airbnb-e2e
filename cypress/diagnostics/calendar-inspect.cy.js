
describe('Airbnb - Calendar Inspection', () => {

    beforeEach(() => {
        homePage.visit();
    });

    it('INSPECT - Should open calendar panel', () => {

        cy.visit('/');

        const calendar = '[data-testid="big-search"] [aria-label="Quando"][role="button"]';

        cy.get(calendar)
            .should('be.visible')
            .click();

        // Verificar se o elemento recebeu foco
        cy.get(calendar).then(($element) => {

            cy.log('Calendar element: ' + $element[0].outerHTML);

        });

        // Inspecionar elementos relacionados a datas
        cy.get('body').then(($body) => {

            const elements = [...$body.find('[aria-label], [data-testid], [role="dialog"]')]
                .map((element) => ({
                    tag: element.tagName,
                    ariaLabel: element.getAttribute('aria-label'),
                    testId: element.getAttribute('data-testid'),
                    role: element.getAttribute('role'),
                    text: element.innerText.trim().substring(0, 120)
                }));

            console.table(elements);

        });

        // Capturar evidência visual
        cy.screenshot('calendar-after-click');

    });

});
