
describe('Airbnb - Search State Inspection', () => {

    const collectSnapshot = (win) => {

        const doc = win.document;
        const bigSearch = doc.querySelector(
            '[data-testid="big-search"]'
        );

        const selectors = {
            onde: '[aria-label="Onde"]',
            quando: '[aria-label="Quando"]',
            quem: '[aria-label="Quem"]',
            buscar: '[aria-label="Buscar"]'
        };

        const selectorCounts = {};

        Object.entries(selectors).forEach(([name, selector]) => {
            selectorCounts[name] =
                doc.querySelectorAll(selector).length;
        });

        const dateElements = [
            ...doc.querySelectorAll('[data-date-string]')
        ].map(element => ({
            tag: element.tagName,
            dateString: element.getAttribute('data-date-string'),
            ariaLabel: element.getAttribute('aria-label'),
            role: element.getAttribute('role'),
            disabled: element.disabled,
            text: element.innerText
        }));

        const dialogElements = [
            ...doc.querySelectorAll(
                '[role="dialog"], [role="grid"], [aria-modal="true"]'
            )
        ].map(element => ({
            tag: element.tagName,
            role: element.getAttribute('role'),
            ariaLabel: element.getAttribute('aria-label'),
            text: element.innerText.substring(0, 300)
        }));

        const consentButtons = [
            ...doc.querySelectorAll('button')
        ]
            .filter(button =>
                button.innerText.includes('Somente o necessário')
            )
            .map(button => ({
                text: button.innerText.trim(),
                visible: button.getClientRects().length > 0
            }));

        return {
            viewport: {
                width: win.innerWidth,
                height: win.innerHeight
            },

            consentButtons,

            bigSearchCount: bigSearch ? 1 : 0,

            bigSearchHTML: bigSearch
                ? bigSearch.outerHTML.substring(0, 12000)
                : null,

            selectorCounts,

            dateElements,

            dialogElements
        };
    };

    it('INSPECT - Collect search diagnostics', () => {

        cy.visit('/');

        let beforeClick;

        // 1. Coletar informações antes do clique
        cy.window().then(win => {
            beforeClick = collectSnapshot(win);
        });

        // 2. Tentar abrir o calendário
        cy.get('body').then($body => {

            const calendar = $body
                .find('[aria-label="Quando"][role="button"]')
                .filter(':visible')
                .first();

            if (calendar.length > 0) {

                cy.wrap(calendar).click();

                cy.log('Calendar control clicked');

            } else {

                cy.log('Calendar control not found or not visible');

            }

        });

        // 3. Screenshot depois do clique
        cy.screenshot('search-after-calendar-click');

        // 4. Coletar informações depois do clique
        cy.window().then(win => {

            const afterClick = collectSnapshot(win);

            const report = {
                timestamp: new Date().toISOString(),
                beforeClick,
                afterClick
            };

            // 5. Salvar diagnóstico em JSON
            return cy.writeFile(
                'cypress/search-state-diagnostics.json',
                report
            );

        });

    });

});
