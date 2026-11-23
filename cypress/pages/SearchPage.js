class SearchPage {
    elements = {
        destination: () => cy.get('[data-testid="structured-search-input-field-query"]'),
        searchButton: () => cy.get('[data-testid="structured-search-input-search-button"]'),
        dates: () => cy.get(
            '[data-testid="big-search"] [role="button"][aria-label*="Quando"], ' +
            '[data-testid="big-search"] [role="button"]:contains("Quando"), ' +
            '[data-testid="big-search"] [role="button"]:contains("Qualquer dia")'
        ),
        guests: () => cy.get(
            '[data-testid="big-search"] [role="button"][aria-label*="Quem"], ' +
            '[data-testid="big-search"] [role="button"]:contains("Quem"), ' +
            '[data-testid="big-search"] [role="button"]:contains("Hóspedes")'
        ),
        adultIncrement: () => cy.get(
            '[aria-label*="aumentar" i][aria-label*="adult" i], ' +
            '[aria-label*="increase" i][aria-label*="adult" i]'
        ),
        calendarDays: () => cy.get(
            '[data-date-string], [data-testid^="calendar-day-"], ' +
            '[role="grid"] button, [role="grid"] [role="button"]'
        )
    };

    validateSearchControls() {
        this.elements.destination().should('be.visible');
        this.elements.dates().should('be.visible');
        this.elements.guests().should('be.visible');
        this.elements.searchButton().should('be.visible').and('be.enabled');
    }

    enterDestination(destination) {
        this.elements.destination().should('be.visible').and('have.value', '');
        this.elements.destination().type(`${destination}{enter}`);
    }

    validateDestination(destination) {
        this.elements.destination().should('have.value', destination);
    }

    openDates() {
        cy.get('body').then(($body) => {
            const isVisible = (element) => element.getClientRects().length > 0
                && window.getComputedStyle(element).visibility !== 'hidden';
            const control = [...$body.find('[aria-label="Quando"][role="button"]')].find(isVisible)
                || [...$body.find('[role="button"], button')].find((element) =>
                    isVisible(element) && /Quando|Qualquer dia/i.test(element.innerText)
                );
            expect(control, 'controle de datas').to.exist;
            control.focus();
            control.dispatchEvent(new KeyboardEvent('keydown', {
                key: 'Enter', code: 'Enter', keyCode: 13, bubbles: true, cancelable: true
            }));
        });
        this.elements.calendarDays().should('have.length.greaterThan', 0);
    }

    selectDate(date) {
        cy.get(
            `[data-date-string="${date}"], [data-testid="calendar-day-${date}"], ` +
            `[role="grid"] [aria-label*="${date}"]`
        ).should('be.visible').and('not.be.disabled').click();
    }

    openGuests() {
        cy.get('body').then(($body) => {
            const isVisible = (element) => element.getClientRects().length > 0
                && window.getComputedStyle(element).visibility !== 'hidden';
            const control = [...$body.find('[aria-label="Quem"][role="button"]')].find(isVisible)
                || [...$body.find('[role="button"], button')].find((element) =>
                    isVisible(element) && /Quem|H.spedes\?/i.test(element.innerText)
                );
            expect(control, 'controle de hóspedes').to.exist;
            control.focus();
            control.dispatchEvent(new KeyboardEvent('keydown', {
                key: 'Enter', code: 'Enter', keyCode: 13, bubbles: true, cancelable: true
            }));
        });
        this.elements.adultIncrement().should('be.visible');
    }

    incrementAdults() {
        this.elements.adultIncrement().should('be.visible').and('be.enabled').click();
    }

    validateGuestCount(count) {
        cy.get('body').should('contain.text', `${count} hóspedes`);
    }

    submitSearch() {
        this.elements.searchButton().should('be.enabled').click();
    }

}

export default SearchPage;
