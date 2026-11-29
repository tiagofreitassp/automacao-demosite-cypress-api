import sessionStore from './sessionStore';
import utils from './utils';

Cypress.Commands.add('adicionarLivroNaColecao', (isbn) => {
  cy.request({
    method: 'POST',
    url: '/BookStore/v1/Books',
    body: {
      userId: sessionStore.userID,
      collectionOfIsbns: [{ isbn }]
    },
    headers: {
      Authorization: `Bearer ${sessionStore.token}`
    }
  }).then((response) => {
    expect(response.status).to.eq(201);
    cy.log(`Livro com o ISBN ${isbn} foi adicionado a coleção do usuário`);
  });
});

Cypress.Commands.add('consultarLivroDaColecao', (isbn) => {
  cy.request({
    method: 'GET',
    url: '/BookStore/v1/Book',
    qs: { ISBN: isbn },
    headers: {
      Authorization: `Bearer ${sessionStore.token}`
    }
  }).then((response) => {
    expect(response.status).to.eq(200);
    expect(response.body.isbn).to.eq(isbn);
    cy.log(`Livro com o ISBN ${isbn} está na coleção do usuário`);
  });
});

Cypress.Commands.add('removerLivroDaColecao', (isbn) => {
  cy.request({
    method: 'DELETE',
    url: '/BookStore/v1/Book',
    body: {
      userId: sessionStore.userID,
      isbn
    },
    headers: {
      Authorization: `Bearer ${sessionStore.token}`,
      'Content-Type': 'application/json'
    }
  }).then((response) => {
    expect(response.status).to.eq(204);
    cy.log(`Livro com o ISBN ${isbn} foi removido da coleção do usuário`);
  });
});

Cypress.Commands.add('verificarLivroExcluido', (isbn) => {
  cy.request({
    method: 'GET',
    url: `/Account/v1/User/${sessionStore.userID}`,
    headers: {
      Authorization: `Bearer ${sessionStore.token}`
    }
  }).then((response) => {
    expect(response.status).to.eq(200);

    const livro = response.body.books.find((book) => book.isbn === isbn);

    if (livro) {
      throw new Error(`Livro com o ISBN ${isbn} ainda está na coleção`);
    }

    cy.log(`Livro com o ISBN ${isbn} realmente foi excluído`);
  });
});