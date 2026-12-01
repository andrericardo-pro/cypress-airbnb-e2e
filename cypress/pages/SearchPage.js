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
        const normalize = (value) => value.normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();

        cy.get('body').then(($body) => {
            const $date = $body.find(
                `[data-date-string="${date}"], [data-testid="calendar-day-${date}"]`
            );
            if ($date.length) {
                expect($date.first()).to.be.visible;
                $date[0].click();
                return;
            }

            const findCalendarDay = ($currentBody) => {
                const visibleElements = [...$currentBody[0].querySelectorAll('*')]
                    .filter((element) => Cypress.$(element).is(':visible'));
                const monthHeadings = visibleElements
                    .filter((element) => /^[a-z]+ de \d{4}$/.test(normalize(element.textContent || '')));
                const monthHeading = monthHeadings
                    .filter((element) => normalize(element.textContent || '') === monthLabel)
                    .sort((left, right) => left.getBoundingClientRect().width
                        - right.getBoundingClientRect().width)[0];
                if (!monthHeading) return null;

                const monthRect = monthHeading.getBoundingClientRect();
                const monthCenters = [...new Set(monthHeadings.map((element) =>
                    normalize(element.textContent || '')
                ))].map((label) => {
                    const heading = monthHeadings
                        .filter((element) => normalize(element.textContent || '') === label)
                        .sort((left, right) => left.getBoundingClientRect().width
                            - right.getBoundingClientRect().width)[0];
                    const rect = heading.getBoundingClientRect();
                    return Math.round(rect.left + rect.width / 2);
                }).sort((left, right) => left - right);
                const headingCenter = Math.round(monthRect.left + monthRect.width / 2);
                const targetMonthCenter = monthCenters.reduce((nearest, center) =>
                    Math.abs(center - headingCenter) < Math.abs(nearest - headingCenter) ? center : nearest
                );
                const dateCandidates = visibleElements
                    .filter((element) => normalize(element.innerText || element.textContent || '') === dayNumber
                        && element.getBoundingClientRect().top > monthRect.bottom
                        && element.getBoundingClientRect().top < monthRect.bottom + 240);
                const targetColumn = dateCandidates.filter((element) => {
                    const rect = element.getBoundingClientRect();
                    const center = Math.round(rect.left + rect.width / 2);
                    const nearestMonthCenter = monthCenters.reduce((nearest, monthCenter) =>
                        Math.abs(monthCenter - center) < Math.abs(nearest - center)
                            ? monthCenter : nearest
                    );
                    return nearestMonthCenter === targetMonthCenter;
                });
                if (!targetColumn.length) return null;
                const dayLabel = targetColumn
                    .filter((element) => element.matches('button, [role="button"]')
                        && Cypress.$(element).is(':visible'))
                    .sort((left, right) => left.getBoundingClientRect().width * left.getBoundingClientRect().height
                        - right.getBoundingClientRect().width * right.getBoundingClientRect().height)[0]
                    || targetColumn.filter((element) => Cypress.$(element).is(':visible'))
                        .sort((left, right) => left.getBoundingClientRect().width * left.getBoundingClientRect().height
                        - right.getBoundingClientRect().width * right.getBoundingClientRect().height)[0];
                if (!dayLabel) return null;

                return dayLabel;
            };

            cy.get('body')
                .should(($currentBody) => {
                    expect(findCalendarDay($currentBody), `dia ${date} no calendário`).to.exist;
                })
                .then(($currentBody) => {
                    const day = findCalendarDay($currentBody);
                    expect(day, `dia ${date} no calendário`).to.be.visible;
                    const details = {
                        date,
                        tag: day.tagName,
                        text: (day.innerText || day.textContent || '').trim(),
                        href: day.getAttribute('href'),
                        ariaLabel: day.getAttribute('aria-label'),
                        role: day.getAttribute('role'),
                        outerHTML: day.outerHTML,
                    };

                    Cypress.log({
                        name: 'selectDate',
                        message: `Elemento encontrado para ${date}: ${JSON.stringify(details)}`,
                    });
                    cy.log(`Elemento encontrado para ${date}: ${JSON.stringify(details)}`);

                    cy.wrap(day).click().then(() => {
                        Cypress.log({ name: 'selectDate', message: `Clique concluído para ${date}` });
                    });
                });
        });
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
