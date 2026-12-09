'use strict';

const fs = require('fs');
const path = require('path');

const songs = [
  {
    title: 'Теплий світанок',
    key: 'G',
    bpm: 92,
    lyricsMd: [
      '[Verse]',
      '[G]Прокидається місто у [D]світлі вікна',
      '[Em]Тихий вітер несе крізь [C]вулиці весну',
      '',
      '[Chorus]',
      '[G]І над дахами [D]день починає шлях',
      '[Em]Ми збережемо [C]цей простий момент',
    ].join('\n'),
  },
  {
    title: 'Open Road',
    key: 'E_minor',
    bpm: 104,
    lyricsMd: [
      '[Verse]',
      '[Em]Morning light is falling [C]soft across the road',
      '[G]Every mile is lighter [D]when we share the load',
      '',
      '[Chorus]',
      '[Em]Take the long way [C]home tonight',
      '[G]Keep a little [D]room for light',
    ].join('\n'),
  },
  {
    title: 'Місто не спить',
    key: 'A_minor',
    bpm: 86,
    lyricsMd: [
      '[Verse]',
      '[Am]Ліхтарі малюють [F]золоті мости',
      '[C]Місто не спить, поки [G]поруч є ти',
      '',
      '[Bridge]',
      '[Dm]Кожен наш крок — це [Am]нова сторінка',
      '[F]Ніч промине, і [E]знову світанок',
    ].join('\n'),
  },
];

function extractChords(lyricsMd) {
  const chords = [];
  const seen = new Set();
  const chordPattern = /^[A-G](?:#|b)?(?:maj7|maj|min7|min|m7|m|dim|aug|sus2|sus4|add9|7|6)?(?:\/[A-G](?:#|b)?)?$/;
  for (const match of lyricsMd.matchAll(/\[([^\]]+)\]/g)) {
    if (chordPattern.test(match[1]) && !seen.has(match[1])) {
      seen.add(match[1]);
      chords.push({ index: chords.length, chord: match[1] });
    }
  }
  return chords;
}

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

async function ensureGenre(strapi) {
  const uid = 'api::genre.genre';
  const name = 'Original Demo';
  const existing = await strapi.db.query(uid).findOne({ where: { name } });
  if (existing) return existing;
  return strapi.entityService.create(uid, {
    data: { name, description: 'Original ChordBook demo material' },
  });
}

async function ensureArtist(strapi) {
  const uid = 'api::artist.artist';
  const name = 'ChordBook Sessions';
  const existing = await strapi.db.query(uid).findOne({ where: { name } });
  if (existing) return existing;
  return strapi.entityService.create(uid, {
    data: {
      name,
      country: 'UA',
      bio: 'Original demonstration artist for ChordBook.',
      publishedAt: new Date(),
    },
  });
}

async function getOwnerId(strapi) {
  const configured = process.env.SEED_OWNER_ID;
  if (!configured) return null;

  const id = Number(configured);
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new Error('SEED_OWNER_ID must be a positive numeric Strapi user ID.');
  }

  const user = await strapi.db
    .query('plugin::users-permissions.user')
    .findOne({ where: { id } });
  if (!user) throw new Error(`No API user found for SEED_OWNER_ID=${id}.`);
  return user.id;
}

async function ensureSong(strapi, song, artistId, genreId, ownerId) {
  const uid = 'api::song.song';
  const existing = await strapi.db.query(uid).findOne({
    where: { title: song.title, artist: artistId },
  });
  if (existing) {
    strapi.log.info(`Seed library: already exists "${song.title}"`);
    return;
  }

  await strapi.entityService.create(uid, {
    data: {
      ...song,
      chords: extractChords(song.lyricsMd),
      artist: artistId,
      genre: genreId,
      ...(ownerId ? { owner: ownerId } : {}),
      publishedAt: new Date(),
    },
  });
  strapi.log.info(`Seed library: created "${song.title}"`);
}

async function run() {
  const strapi = await bootstrapStrapi();
  try {
    const [artist, genre, ownerId] = await Promise.all([
      ensureArtist(strapi),
      ensureGenre(strapi),
      getOwnerId(strapi),
    ]);

    for (const song of songs) {
      await ensureSong(strapi, song, artist.id, genre.id, ownerId);
    }
    strapi.log.info('Original ChordBook demo library is ready.');
  } catch (error) {
    strapi.log.error('Library seed failed.', error);
    process.exitCode = 1;
  } finally {
    await strapi.destroy();
  }
}

run();
