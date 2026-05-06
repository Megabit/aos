const cypress = require('cypress');

process.env.NODE_ENV = 'test';

const server = require('./start-server');

cypress.run().then(({ failures }) => {
  server.close();
  process.exit(failures === 0 ? 0 : 1);
});
