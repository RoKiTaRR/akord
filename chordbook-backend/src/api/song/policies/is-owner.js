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

  if (!song.owner) {
    return ctx.forbidden('This song has no owner and cannot be changed through the API');
  }

  if (String(song.owner.id) !== String(user.id)) {
    return ctx.forbidden('You are not the owner');
  }

  return true;
};
