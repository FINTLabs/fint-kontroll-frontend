describe('Check header links', () => {
    const homePath = '/fintlabs-no/';

    it('Returns to the home page via the logo after opening Brukere', () => {
        cy.visit('/');
        cy.get('#welcome-text').should('be.visible');
        cy.wait(1000); // The menu can be visible before React hydrates it in development.

        cy.get('#dropdown-button').click();
        cy.contains('[role="menuitem"]', 'Brukere').click();
        cy.location('pathname').should('eq', `${homePath}brukere`);

        cy.intercept('GET', `${homePath}_.data*`).as('homeData');
        cy.get('#header-logo').click();
        cy.wait('@homeData').its('response.statusCode').should('eq', 200);
        cy.location('pathname').should('eq', homePath);
        cy.get('#welcome-text').should('be.visible');
    });

    it('Returns to the home page via the menu', () => {
        cy.visit('/brukere');
        cy.intercept('GET', `${homePath}_.data*`).as('homeData');
        cy.wait(1000); // Allow the server-rendered menu to hydrate before clicking.

        cy.get('#dropdown-button').click();
        cy.contains('[role="menuitem"]', 'Til forsiden').click();
        cy.wait('@homeData').its('response.statusCode').should('eq', 200);
        cy.location('pathname').should('eq', homePath);
        cy.get('#welcome-text').should('be.visible');
    });
});
