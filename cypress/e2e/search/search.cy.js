import HomePage from '../../pages/HomePage';
import SearchPage from '../../pages/SearchPage';

describe('Airbnb - controles e destino', () => {
    const home = new HomePage();
    const search = new SearchPage();

    beforeEach(() => home.visit());

    it('TC002 - apresenta os controles de pesquisa', () => {
        home.validateHomePage();
        search.validateSearchControls();
    });

    it('TC003 - informa Manaus como destino', () => {
        search.enterDestination('Manaus');
        search.validateDestination('Manaus');
    });
});
