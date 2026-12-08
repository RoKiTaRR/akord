/* eslint-disable no-console */
'use strict';

const fs = require('fs');
const path = require('path');

async function bootstrapStrapi() {
  const { createStrapi } = require('@strapi/strapi');
  const appDir = process.cwd();
  const distDir = path.join(appDir, 'dist');

  const strapi = await createStrapi({
    appDir,
    distDir: fs.existsSync(distDir) ? distDir : undefined,
  });

  await strapi.start();
  return strapi;
}

async function ensureRole(strapi, type = 'authenticated') {
  const role = await strapi.db.query('plugin::users-permissions.role').findOne({
    where: { type },
  });

  if (!role) {
    throw new Error(`Role "${type}" not found. Create it in Users & Permissions.`);
  }

  return role;
}

async function ensureUser(strapi, { email, username, password, roleId }) {
  let user = await strapi.db
    .query('plugin::users-permissions.user')
    .findOne({ where: { email } });

  if (!user) {
    if (!password) {
      throw new Error('Set SEED_USER_PASSWORD before creating the demo user.');
    }

    if (process.env.NODE_ENV === 'production' && password === 'password123') {
      throw new Error(
        'Refusing to create the demo user with password123 in production.'
      );
    }

    user = await strapi.entityService.create('plugin::users-permissions.user', {
      data: {
        email,
        username,
        password,
        confirmed: true,
        blocked: false,
        provider: 'local',
        role: roleId,
      },
    });
    console.log(`✔ Created user: ${email}`);
  } else {
    console.log(`↷ User exists: ${email}`);
  }

  return user;
}

async function ensureUniqueByName(strapi, uid, name) {
  const existing = await strapi.db.query(uid).findOne({ where: { name } });
  if (existing) {
    console.log(`↷ ${uid} exists "${name}"`);
    return existing;
  }

  const created = await strapi.entityService.create(uid, { data: { name } });
  console.log(`✔ Created ${uid} "${name}"`);
  return created;
}

async function ensureArtist(strapi, name) {
  const existing = await strapi.db.query('api::artist.artist').findOne({ where: { name } });
  if (existing) {
    console.log(`↷ Artist exists "${name}"`);
    return existing;
  }

  const created = await strapi.entityService.create('api::artist.artist', {
    data: { name, country: 'UA' },
  });
  console.log(`✔ Created artist "${name}"`);
  return created;
}

async function ensureAlbum(strapi, title, year, artistId) {
  const existing = await strapi.db.query('api::album.album').findOne({ where: { title } });
  if (existing) {
    console.log(`↷ Album exists "${title}"`);
    return existing;
  }

  const created = await strapi.entityService.create('api::album.album', {
    data: { title, year, artist: artistId },
  });
  console.log(`✔ Created album "${title}"`);
  return created;
}

async function ensureSong(
  strapi,
  { title, lyricsMd, chords, key, bpm, genreId, artistId, albumId, ownerId }
) {
  const existing = await strapi.db.query('api::song.song').findOne({
    where: { title, artist: artistId },
  });

  if (existing) {
    console.log(`↷ Song exists "${title}"`);
    return existing;
  }

  const created = await strapi.entityService.create('api::song.song', {
    data: {
      title,
      lyricsMd,
      chords,
      key,
      bpm,
      genre: genreId,
      artist: artistId,
      album: albumId,
      owner: ownerId,
      publishedAt: new Date(),
    },
  });

  console.log(`✔ Created song "${title}"`);
  return created;
}

async function run() {
  const strapi = await bootstrapStrapi();

  try {
    const authenticated = await ensureRole(strapi, 'authenticated');
    const demoUser = await ensureUser(strapi, {
      email: 'demo@chordbook.dev',
      username: 'demo',
      password: process.env.SEED_USER_PASSWORD,
      roleId: authenticated.id,
    });

    const rock = await ensureUniqueByName(strapi, 'api::genre.genre', 'Rock');
    await ensureUniqueByName(strapi, 'api::genre.genre', 'Pop');
    await ensureUniqueByName(strapi, 'api::genre.genre', 'Folk');

    const exampleArtist = await ensureArtist(strapi, 'Example Artist');
    const exampleAlbum = await ensureAlbum(strapi, 'Example Album', 2020, exampleArtist.id);

    const lyricsMd = [
      '# My First Song',
      '',
      'This is a simple **demo** song with chords.',
      '',
      'Verse:',
      'C           G',
      'Hello from the chord book,',
      'Am          F',
      'Singing lines and hooks.',
      '',
      'Chorus:',
      'C        G       Am      F',
      'La-la-la, we play along today.',
      '',
    ].join('\n');

    const chords = [
      { index: 0, chord: 'C' },
      { index: 12, chord: 'G' },
      { index: 24, chord: 'Am' },
      { index: 36, chord: 'F' },
    ];

    await ensureSong(strapi, {
      title: 'My First Song',
      lyricsMd,
      chords,
      key: 'C',
      bpm: 96,
      genreId: rock.id,
      artistId: exampleArtist.id,
      albumId: exampleAlbum.id,
      ownerId: demoUser.id,
    });

    console.log('\n🎉 Seed complete.');
  } catch (err) {
    console.error('Seed error:', err);
    process.exitCode = 1;
  } finally {
    await strapi.destroy();
  }
}

run();
