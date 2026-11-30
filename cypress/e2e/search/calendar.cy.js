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

    const openGuestSelector = () => {
        home.dismissCookieConsent();
        search.openGuests();
        home.dismissCookieConsent();
    };

    const incrementAdults = () => {
        search.incrementAdults();
        home.dismissCookieConsent();
    };

    const prepareSearch = () => {
        home.dismissCookieConsent();
        search.enterDestination('Manaus');
        selectStay();
        openGuestSelector();
        incrementAdults();
        incrementAdults();
        search.validateGuestCount(2);
    };

    beforeEach(() => home.visit());

    it('TC004 - abre o calendário ao selecionar Quando', () => {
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

    it('TC007 - incrementa a quantidade de adultos', () => {
        openGuestSelector();
        incrementAdults();
        incrementAdults();
        search.validateAdultCount(2);
    });

    it('TC008 - apresenta corretamente dois hóspedes', () => {
        openGuestSelector();
        incrementAdults();
        incrementAdults();
        search.validateGuestCount(2);
    });

    it('TC009 - executa a pesquisa com destino, datas e dois adultos', () => {
        prepareSearch();
        search.submitSearch();
        cy.location('pathname', { timeout: 30000 }).should('include', '/s/Manaus/homes');
        cy.location('search').should('include', 'adults=2');
    });

    it('TC010 - carrega acomodações nos resultados', () => {
        prepareSearch();
        search.submitSearch();
        listing.validateLoadedResults();
    });
});
