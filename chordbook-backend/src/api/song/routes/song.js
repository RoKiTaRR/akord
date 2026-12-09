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
      config: {},
    },
    {
      method: 'PUT',
      path: '/songs/:id',
      handler: 'song.update',
      config: {
        policies: ['api::song.is-owner'],
      },
    },
    {
      method: 'DELETE',
      path: '/songs/:id',
      handler: 'song.delete',
      config: {
        policies: ['api::song.is-owner'],
      },
    },
    {
      method: 'PUT',
      path: '/songs/:id/publication',
      handler: 'song.setPublication',
      config: {
        policies: ['api::song.is-owner'],
      },
    },
  ],
};
