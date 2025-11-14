'use strict';

module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/songs',
      handler: 'song.find',
      config: { auth: false },
    },
    {
      method: 'GET',
      path: '/songs/:id',
      handler: 'song.findOne',
      config: { auth: false },
    },
    {
      method: 'POST',
      path: '/songs',
      handler: 'song.create',
      config: { auth: { scope: ['authenticated'] } },
    },
    {
      method: 'PUT',
      path: '/songs/:id',
      handler: 'song.update',
      config: {
        auth: { scope: ['authenticated'] },
        policies: ['api::song.is-owner'],
      },
    },
    {
      method: 'DELETE',
      path: '/songs/:id',
      handler: 'song.delete',
      config: {
        auth: { scope: ['authenticated'] },
        policies: ['api::song.is-owner'],
      },
    },
  ],
};
