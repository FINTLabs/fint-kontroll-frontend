const cases = [
    {
        tab: 'brukere',
        searchField: '#user-search',
        firstSearch: 'Lasse Luft',
        secondSearch: 'Marie Henriksen',
    },
    {
        tab: 'grupper',
        searchField: '#search-role',
        firstSearch: 'fellestjenester',
        secondSearch: 'Fylkeshus',
    },
];

describe('Søk etter tildeling', () => {
    for (const { tab, searchField, firstSearch, secondSearch } of cases) {
        it(`viser det nye søket etter tildeling i ${tab}`, () => {
            cy.intercept('GET', '**/__manifest?*').as('routeManifest');
            cy.visit(`/ressurs/5/ny-tildeling/${tab}`);
            cy.wait('@routeManifest');
            cy.get(searchField)
                .type(firstSearch)
                .closest('form')
                .find('button[type=submit]')
                .click();
            cy.location('search').should((query) => {
                expect(new URLSearchParams(query).get('search')).to.equal(firstSearch);
            });

            cy.contains('tr', firstSearch).contains('button', 'Tildel').click();
            cy.contains('dialog button', 'Lagre').click();
            cy.contains('[role="alert"]', 'Tildelingen var vellykket!').should('exist');
            cy.location('search').should('include', 'page=0');

            cy.get(searchField).clear().type(secondSearch);
            cy.get(searchField).closest('form').find('button[type=submit]').click();
            cy.location('search').should((query) => {
                const params = new URLSearchParams(query);
                expect(params.get('search')).to.equal(secondSearch);
                expect(params.has('page')).to.equal(false);
            });
        });
    }
});
