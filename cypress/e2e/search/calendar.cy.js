import HomePage from '../../pages/HomePage';
import SearchPage from '../../pages/SearchPage';
import ListingPage from '../../pages/ListingPage';

describe('Airbnb - calendário, hóspedes e pesquisa', () => {
    const home = new HomePage();
    const search = new SearchPage();
    const listing = new ListingPage();

    // Datas móveis evitam que a suíte passe a selecionar datas no passado.
    const checkIn = new Date();
    checkIn.setHours(12, 0, 0, 0);
    checkIn.setDate(checkIn.getDate() + 14);
    const checkOut = new Date(checkIn);
    checkOut.setDate(checkOut.getDate() + 2);
    const dateString = (date) => date.toISOString().slice(0, 10);
    const dates = { checkIn: dateString(checkIn), checkOut: dateString(checkOut) };

    const selectCheckIn = () => {
        home.dismissCookieConsent();
        search.openDates();
        search.selectDate(dates.checkIn);
    };

    const selectStay = () => {
        selectCheckIn();
        home.dismissCookieConsent();
        search.openDates();
        home.dismissCookieConsent();
        search.selectDate(dates.checkOut);
    };

    const prepareSearch = () => {
        search.enterDestination('Manaus');
        selectStay();
        search.openGuests();
        search.incrementAdults();
        search.validateGuestCount(2);
    };

    beforeEach(() => home.visit());

    it.skip('TC004 - abre o calendário ao selecionar Quando', () => {
        search.openDates();
        search.elements.dates().filter(':visible').first().should('have.attr', 'aria-expanded', 'true');
    });

    it('TC005 - seleciona a data de check-in', () => {
        selectCheckIn();
        search.elements.dates().should('contain.text', checkIn.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', ''));
    });

    it('TC006 - seleciona checkout posterior ao check-in', () => {
        selectStay();
        cy.wrap(dates.checkOut > dates.checkIn).should('be.true');
        search.elements.dates().should('not.contain.text', 'Insira as datas');
    });

    it.only('TC007 - incrementa a quantidade de adultos', () => {
        search.openGuests();
        search.incrementAdults();
        search.validateGuestCount(2);
    });

    it.skip('TC008 - apresenta corretamente dois hóspedes', () => {
        search.openGuests();
        search.incrementAdults();
        search.validateGuestCount(2);
    });

    it.skip('TC009 - executa a pesquisa com destino, datas e dois adultos', () => {
        prepareSearch();
        search.submitSearch();
        cy.location('search', { timeout: 30000 }).should('include', 'query=Manaus');
        cy.location('search').should('include', 'adults=2');
    });

    it.skip('TC010 - carrega acomodações nos resultados', () => {
        prepareSearch();
        search.submitSearch();
        listing.validateLoadedResults();
    });
});
