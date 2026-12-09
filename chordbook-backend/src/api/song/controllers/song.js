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
      publicationState: 'preview',
      filters: { owner: { id: { $eq: user.id } } },
      populate: {
        artist: true,
        genre: true,
        album: true,
      },
      sort: { createdAt: 'desc' },
    });

    ctx.body = { data };
  },

  async setPublication(ctx) {
    const published = ctx.request.body?.data?.published;
    if (typeof published !== 'boolean') {
      return ctx.badRequest('The published field must be a boolean');
    }

    const data = await strapi.entityService.update('api::song.song', ctx.params.id, {
      data: { publishedAt: published ? new Date().toISOString() : null },
    });

    ctx.body = { data };
  },
}));
