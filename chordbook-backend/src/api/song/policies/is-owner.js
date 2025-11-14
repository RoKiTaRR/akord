'use strict';

module.exports = async (ctx, config, { strapi }) => {
  const user = ctx.state.user;
  if (!user) {
    return ctx.unauthorized('Not authenticated');
  }

  const { id } = ctx.params;
  const song = await strapi.db.query('api::song.song').findOne({
    where: { id },
    populate: ['owner'],
  });

  if (!song) {
    return ctx.notFound('Song not found');
  }

  if (song.owner && song.owner.id !== user.id && user.role?.type !== 'admin') {
    return ctx.forbidden('You are not the owner');
  }

  return true;
};
