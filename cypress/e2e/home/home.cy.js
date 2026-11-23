import HomePage from '../../pages/HomePage';

describe('Airbnb - página inicial', () => {
    const home = new HomePage();

    beforeEach(() => home.visit());

    it('TC001 - carrega a página inicial', () => {
        home.validateHomePage();
        cy.title().should('not.be.empty');
    });
});
