describe('setting: duration', function() {
  before(() => {
    cy.visit('/');
  });

  it('Should set default duration attribue on body', function() {
    cy.initAOS();
    cy.get('body').should('have.attr', 'data-aos-duration', '400');
    cy.get('body').should($body => {
      expect($body[0].style.getPropertyValue('--aos-duration')).to.eq('400ms');
    });
  });

  it('Should respect global duration setting and set attribue on body', function() {
    cy.initAOS({
      duration: 2000
    });
    cy.get('body').should('have.attr', 'data-aos-duration', '2000');
    cy.get('body').should($body => {
      expect($body[0].style.getPropertyValue('--aos-duration')).to.eq('2000ms');
    });
  });
});
