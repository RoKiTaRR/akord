/* eslint-disable no-console */
'use strict';

async function bootstrapStrapi() {
  const { createStrapi } = require('@strapi/strapi');
  const appDir = process.cwd();

  const strapi = await createStrapi({ appDir });
  await strapi.start();
  return strapi;
}

async function run() {
  const ownerId = Number(process.argv[2]);
  if (!Number.isInteger(ownerId) || ownerId <= 0) {
    throw new Error('Usage: node ./scripts/backfill-owner.js <user-id>');
  }

  const strapi = await bootstrapStrapi();

  try {
    const user = await strapi.db
      .query('plugin::users-permissions.user')
      .findOne({ where: { id: ownerId } });

    if (!user) {
      throw new Error(`Users-permissions user ${ownerId} was not found.`);
    }

    let updated = 0;
    while (true) {
      const unownedSongs = await strapi.entityService.findMany(
        'api::song.song',
        {
          filters: { owner: { id: { $null: true } } },
          fields: ['id'],
          pagination: { page: 1, pageSize: 100 },
        }
      );

      if (unownedSongs.length === 0) {
        break;
      }

      for (const song of unownedSongs) {
        await strapi.entityService.update('api::song.song', song.id, {
          data: { owner: ownerId },
        });
        updated += 1;
      }
    }

    console.log(`Assigned owner ${ownerId} to ${updated} song(s).`);
  } finally {
    await strapi.destroy();
  }
}

run().catch((error) => {
  console.error('Owner backfill failed:', error);
  process.exitCode = 1;
});
