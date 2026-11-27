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
        this.elements.dates().filter(':visible').first()
            .should('be.visible')
            .then(($control) => {
                if ($control.attr('aria-expanded') !== 'true') $control[0].click();
            });
        this.elements.dates().filter(':visible').first()
            .should('have.attr', 'aria-expanded', 'true');
        cy.get('[data-testid="big-search"] [aria-busy="true"]', { timeout: 30000 })
            .should('not.exist');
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
                cy.wrap($date.first())
                    .should('be.visible').then(($element) => $element[0].click());
                return;
            }

            const findCalendarDay = ($currentBody) => {
                const visibleElements = [...$currentBody[0].querySelectorAll('*')]
                    .filter((element) => element.getClientRects().length > 0);
                const monthHeading = visibleElements
                    .filter((element) => normalize(element.textContent || '') === monthLabel)
                    .sort((left, right) => left.getBoundingClientRect().width
                        - right.getBoundingClientRect().width)[0];
                if (!monthHeading) return null;

                const monthRect = monthHeading.getBoundingClientRect();
                const dateCandidates = visibleElements
                    .filter((element) => normalize(element.innerText || element.textContent || '') === dayNumber
                        && element.getBoundingClientRect().top > monthRect.bottom
                        && element.getBoundingClientRect().top < monthRect.bottom + 240);
                const rawCenters = dateCandidates.map((element) => {
                    const rect = element.getBoundingClientRect();
                    return Math.round(rect.left + rect.width / 2);
                }).sort((left, right) => left - right);
                const centers = rawCenters.reduce((groups, center) => {
                    const currentGroup = groups[groups.length - 1];
                    if (!currentGroup || center - currentGroup[currentGroup.length - 1] > 8) {
                        groups.push([center]);
                    } else {
                        currentGroup.push(center);
                    }
                    return groups;
                }, []).map((group) => group[Math.floor(group.length / 2)]);
                if (!centers.length) return null;

                const currentDate = new Date();
                const targetMonthIndex = selectedDate.getFullYear() === currentDate.getFullYear()
                    && selectedDate.getMonth() === currentDate.getMonth() ? 0 : 1;
                const targetCenter = centers[Math.min(targetMonthIndex, centers.length - 1)];
                const targetColumn = dateCandidates.filter((element) => {
                    const rect = element.getBoundingClientRect();
                    return Math.abs(Math.round(rect.left + rect.width / 2) - targetCenter) <= 8;
                });
                const dayLabel = targetColumn
                    .filter((element) => element.matches('button, [role="button"]'))
                    .sort((left, right) => left.getBoundingClientRect().width * left.getBoundingClientRect().height
                        - right.getBoundingClientRect().width * right.getBoundingClientRect().height)[0]
                    || targetColumn.sort((left, right) => left.getBoundingClientRect().width * left.getBoundingClientRect().height
                        - right.getBoundingClientRect().width * right.getBoundingClientRect().height)[0];
                if (!dayLabel) return null;

                let dayCell = dayLabel;
                for (let parent = dayLabel.parentElement; parent && parent !== $currentBody[0]; parent = parent.parentElement) {
                    const rect = parent.getBoundingClientRect();
                    if (parent.matches('button, [role="button"]')
                        || (window.getComputedStyle(parent).cursor === 'pointer'
                            && rect.width <= 80 && rect.height <= 80)) {
                        dayCell = parent;
                        break;
                    }
                    if (rect.width > 80 || rect.height > 80) break;
                    dayCell = parent;
                }
                return dayCell;
            };

            cy.get('body')
                .should(($currentBody) => {
                    expect(findCalendarDay($currentBody), `dia ${date} no calendário`).to.exist;
                })
                .then(($currentBody) => {
                    const day = findCalendarDay($currentBody);
                    const dayRect = day.getBoundingClientRect();
                    const bodyRect = $currentBody[0].getBoundingClientRect();
                    cy.wrap($currentBody).click(
                        dayRect.left - bodyRect.left + dayRect.width / 2,
                        dayRect.top - bodyRect.top + dayRect.height / 2,
                        { force: true, waitForAnimations: false, scrollBehavior: false }
                    );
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
        this.elements.adultIncrement().should('be.visible').and('be.enabled').click();
    }

    validateGuestCount(count) {
        cy.get('body').should('contain.text', `${count} hÃ³spedes`);
    }

    submitSearch() {
        this.elements.searchButton().should('be.enabled').click();
    }

}

export default SearchPage;
