'use strict';

const { factories } = require('@strapi/strapi');
const { withAuthenticatedOwner } = require('../utils/create-song-data');

module.exports = factories.createCoreController('api::song.song', ({ strapi }) => ({
  async create(ctx) {
    const user = ctx.state.user;

    if (!user) {
      return ctx.unauthorized('Authentication required');
    }

    const body = ctx.request.body || {};
    const data = body.data;
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return ctx.badRequest('Missing "data" object in the request body');
    }

    const { owner: _untrustedOwner, ...clientData } = data;
    await this.validateQuery(ctx);
    const sanitizedQuery = await this.sanitizeQuery(ctx);
    await this.validateInput(clientData, ctx);
    const sanitizedInput = await this.sanitizeInput(clientData, ctx);
    const entity = await strapi.service('api::song.song').create({
      ...sanitizedQuery,
      data: withAuthenticatedOwner(sanitizedInput, user.id),
    });

    const storedEntity = await strapi.db.query('api::song.song').findOne({
      where: { id: entity.id },
      populate: ['owner'],
    });
    if (String(storedEntity?.owner?.id) !== String(user.id)) {
      await strapi.entityService.delete('api::song.song', entity.id);
      strapi.log.error(`Created song ${entity.id} without authenticated owner; removed it`);
      return ctx.internalServerError('Could not associate the song with the authenticated user');
    }

    const sanitizedEntity = await this.sanitizeOutput(entity, ctx);
    return this.transformResponse(sanitizedEntity);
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
