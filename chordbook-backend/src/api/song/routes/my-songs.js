'use strict';

module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/my/songs',
      handler: 'song.me',
      config: {
        auth: { scope: ['authenticated'] },
        policies: [],
        middlewares: [],
      },
    },
  ],
};
