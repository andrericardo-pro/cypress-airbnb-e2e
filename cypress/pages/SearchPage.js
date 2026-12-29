class SearchPage {
    elements = {
        destination: () => cy.get('[data-testid="structured-search-input-field-query"]'),
        searchButton: () => cy.get('[data-testid="structured-search-input-search-button"]'),
        dates: () => cy.get(
            '[role="button"][aria-label*="Quando"], ' +
            '[role="button"]:contains("Quando"), ' +
            '[role="button"]:contains("Qualquer dia"), ' +
            'button[aria-label*="Quando"], ' +
            'button:contains("Quando"), ' +
            'button:contains("Qualquer dia")'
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
    };

    validateSearchControls() {
        this.elements.destination().should('be.visible');
        this.elements.dates().should('be.visible');
        this.elements.guests().should('be.visible');
        this.elements.searchButton().should('be.visible').and('be.enabled');
    }

    enterDestination(destination) {
        this.elements.destination().should('be.visible').and('have.value', '');
        this.elements.destination().type(destination);
        this.elements.destination().should('have.value', destination);
    }

    validateDestination(destination) {
        this.elements.destination().should('have.value', destination);
    }

    normalizeCalendarText(value) {
        return value.normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
    }

    openDates() {
        this.elements.dates().filter(':visible').first()
            .should('be.visible')
            .then(($control) => {
                if ($control.attr('aria-expanded') !== 'true') $control[0].click();
            });
        this.elements.dates().filter(':visible').first()
            .should('have.attr', 'aria-expanded', 'true');
    }

    selectDate(date) {
        this.openDates();
        const selectedDate = new Date(`${date}T12:00:00`);
        const dayNumber = String(selectedDate.getDate());
        const monthLabel = selectedDate.toLocaleDateString('pt-BR', {
            month: 'long', year: 'numeric'
        }).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
        const dateSelector = `[data-date-string="${date}"], [data-testid="calendar-day-${date}"]`;

        cy.get('body').should(($body) => {
            const explicitDate = [...$body[0].querySelectorAll(dateSelector)]
                .find((element) => Cypress.$(element).is(':visible'));
            if (explicitDate) return;
            expect(this.findCalendarDay($body, monthLabel, dayNumber), `dia ${date} no calendário`)
                .to.exist;
        }).then(($body) => {
            const explicitDate = [...$body[0].querySelectorAll(dateSelector)]
                .find((element) => Cypress.$(element).is(':visible'));
            const day = explicitDate || this.findCalendarDay($body, monthLabel, dayNumber);
            expect(day, `dia ${date} no calendário`).to.exist;
            // O Airbnb substitui os botões durante a animação do calendário;
            // clicar no nó já resolvido evita que a espera de actionability do
            // Cypress tente usar uma referência removida pelo re-render.
            day.click();
        });
    }

    findCalendarDay($body, monthLabel, dayNumber) {
        const visible = (element) => Cypress.$(element).is(':visible');
        const headings = [...$body[0].querySelectorAll('*')]
            .filter((element) => {
                const label = this.normalizeCalendarText(element.textContent || '');
                return visible(element) && /^[a-z]+ de \d{4}$/.test(label);
            });
        const targetHeadings = headings.filter((element) =>
            this.normalizeCalendarText(element.textContent || '') === monthLabel);
        const heading = targetHeadings.sort((left, right) =>
            left.getBoundingClientRect().width - right.getBoundingClientRect().width)[0];
        if (!heading) return null;

        const monthCenters = [...new Set(headings.map((element) => {
            const rect = element.getBoundingClientRect();
            return Math.round(rect.left + rect.width / 2);
        }))];
        const targetRect = heading.getBoundingClientRect();
        const targetCenter = Math.round(targetRect.left + targetRect.width / 2);
        const candidates = [...$body[0].querySelectorAll('button, [role="button"]')]
            .filter((element) => visible(element)
                && this.normalizeCalendarText(element.innerText || element.textContent || '') === dayNumber
                && element.getBoundingClientRect().top > targetRect.bottom
                && element.getBoundingClientRect().top < targetRect.bottom + 260)
            .filter((element) => {
                const rect = element.getBoundingClientRect();
                const center = Math.round(rect.left + rect.width / 2);
                const nearestMonthCenter = monthCenters.reduce((nearest, monthCenter) =>
                    Math.abs(monthCenter - center) < Math.abs(nearest - center)
                        ? monthCenter : nearest
                );
                return nearestMonthCenter === targetCenter;
            });
        return candidates[0] || null;
    }

    openGuests() {
        cy.get('body').then(($body) => {
            const isVisible = (element) => element.getClientRects().length > 0
                && window.getComputedStyle(element).visibility !== 'hidden';
            const control = [...$body.find('[aria-label="Quem"][role="button"]')].find(isVisible)
                || [...$body.find('[role="button"], button')].find((element) =>
                    isVisible(element) && /Quem|H.spedes\?/i.test(element.innerText)
                );
            expect(control, 'controle de hÃ³spedes').to.exist;
            control.focus();
            control.dispatchEvent(new KeyboardEvent('keydown', {
                key: 'Enter', code: 'Enter', keyCode: 13, bubbles: true, cancelable: true
            }));
        });
        this.elements.adultIncrement().should('be.visible');
    }

    incrementAdults() {
        this.elements.adultIncrement().should('be.visible').and('be.enabled')
            .then(($button) => $button[0].click());
    }

    validateGuestCount(count) {
        cy.get('body').should(($body) => {
            const text = $body.text().replace(/\u00a0/g, ' ').replace(/\s+/g, ' ');
            expect(text).to.include(`${count} hóspedes`);
        });
    }

    validateAdultCount(count) {
        this.elements.adultIncrement().should('be.visible').then(($button) => {
            let row = $button[0].parentElement;
            let actualCount;
            while (row && row.tagName !== 'BODY') {
                const match = (row.innerText || '')
                    .replace(/\u00a0/g, ' ')
                    .match(/(?:^|\s)(\d+)\s+Adultos\b/i);
                if (match) {
                    actualCount = Number(match[1]);
                    break;
                }
                row = row.parentElement;
            }
            expect(actualCount, 'contador de adultos').to.equal(count);
        });
    }

    submitSearch() {
        this.elements.searchButton().should('be.enabled').click();
    }

}

export default SearchPage;
