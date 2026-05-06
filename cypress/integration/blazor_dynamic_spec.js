describe('Blazor dynamic rendering support', function() {
  it('Should initialize when startEvent load has already fired', function() {
    cy.visit('/');
    cy
      .document()
      .its('readyState')
      .should('eq', 'complete');

    cy.initAOS({
      startEvent: 'load'
    });

    cy.get('.aos-init').should('have.length', 24);
    cy.get('.aos-animate').should('have.length', 6);
  });

  it('Should detect nested dynamically rendered data-aos elements', function() {
    cy.visit('/async.html');
    cy.initAOS();

    cy.get('.aos-item').should('have.length', 0);

    cy.document().then(document => {
      const wrapper = document.createElement('div');
      wrapper.innerHTML = `
        <section>
          <div class="aos-item" data-aos=""></div>
        </section>
      `;

      document.querySelector('.aos-all').appendChild(wrapper);
    });

    cy.get('.aos-item').should('have.length', 1);
    cy.get('.aos-init').should('have.length', 1);
    cy.get('.aos-animate').should('have.length', 1);
  });

  it('Should keep init idempotent across repeated calls', function() {
    let inCount = 0;

    cy
      .visit('/')
      .document()
      .then(document => {
        document.addEventListener('aos:in', () => {
          inCount += 1;
        });
      })
      .initAOS()
      .initAOS()
      .initAOS();

    cy.then(() => {
      expect(inCount).to.eq(6);
    });

    cy.scrollTo(0, 200);

    cy.then(() => {
      expect(inCount).to.eq(9);
    });
  });
});
