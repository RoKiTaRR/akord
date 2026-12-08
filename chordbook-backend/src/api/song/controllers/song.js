'use strict';

const { factories } = require('@strapi/strapi');

module.exports = factories.createCoreController('api::song.song', ({ strapi }) => ({
  async create(ctx) {
    const user = ctx.state.user;

    if (!user) {
      return ctx.unauthorized('Authentication required');
    }

    const body = ctx.request.body || {};
    const data = body.data || {};
    ctx.request.body = {
      ...body,
      data: {
        ...data,
        owner: user.id,
      },
    };

    return super.create(ctx);
  },

  async update(ctx) {
    const body = ctx.request.body || {};
    const data = body.data || {};
    const { owner, ...safeData } = data;

    ctx.request.body = {
      ...body,
      data: safeData,
    };

    return super.update(ctx);
  },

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
