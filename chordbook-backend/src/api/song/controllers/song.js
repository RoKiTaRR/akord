'use strict';

const { factories } = require('@strapi/strapi');

module.exports = factories.createCoreController('api::song.song', ({ strapi }) => ({
  async me(ctx) {
    const user = ctx.state.user;

    if (!user) {
      return ctx.unauthorized('Authentication required');
    }

    const data = await strapi.entityService.findMany('api::song.song', {
      filters: { owner: user.id },
      populate: {
        artist: true,
        genre: true,
        album: true,
      },
      sort: { createdAt: 'desc' },
    });

    ctx.body = { data };
  },
}));
