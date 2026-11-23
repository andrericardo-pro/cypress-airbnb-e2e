class ListingPage {
    elements = {
        cards: () => cy.get('[data-testid="card-container"]'),
        main: () => cy.get('main')
    };

    validateLoadedResults() {
        cy.location('pathname', { timeout: 30000 }).should('include', '/s/');
        this.elements.main().should('be.visible');
        this.elements.cards().should('have.length.greaterThan', 0);
    }
}

export default ListingPage;
