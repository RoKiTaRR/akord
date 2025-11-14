BEGIN TRANSACTION;

DELETE FROM songs_owner_links;
DELETE FROM songs_artist_links;
DELETE FROM songs_genre_links;
DELETE FROM songs_album_links;
DELETE FROM songs;
DELETE FROM albums_artist_links;
DELETE FROM albums;
DELETE FROM artists;
DELETE FROM genres;
DELETE FROM chords;
DELETE FROM up_users_role_links;
DELETE FROM up_users;
DELETE FROM up_roles;

INSERT INTO up_roles (id, name, description, type, created_at, updated_at) VALUES
  (1, 'Authenticated', 'Default authenticated users role', 'authenticated', '2024-01-01 00:00:00', '2024-01-01 00:00:00'),
  (2, 'Public', 'Public visitors role', 'public', '2024-01-01 00:00:00', '2024-01-01 00:00:00');

INSERT INTO up_users (id, username, email, provider, password, confirmed, blocked, created_at, updated_at)
VALUES (1, 'demo', 'demo@chordbook.dev', 'local', '$2a$10$Wq9xgsy1q2EXAMPLE2f4xSuR7xD5YUl7c9Pv4a9jVjYwRQ/2Y2TQ6', 1, 0, '2024-01-01 00:00:00', '2024-01-01 00:00:00');

INSERT INTO up_users_role_links (id, user_id, role_id, user_order) VALUES
  (1, 1, 1, NULL);

INSERT INTO artists (id, name, bio, country, published_at, created_at, updated_at)
VALUES
  (1, 'Example Artist', 'Ukrainian indie artist blending folk and electronic textures.', 'Ukraine', '2024-01-01 00:00:00', '2024-01-01 00:00:00', '2024-01-01 00:00:00'),
  (2, 'Night Owls', 'Studio collective focused on cinematic soundscapes.', 'USA', '2024-01-02 00:00:00', '2024-01-02 00:00:00', '2024-01-02 00:00:00');

INSERT INTO genres (id, name, description, created_at, updated_at)
VALUES
  (1, 'Rock', 'Guitars, drums, loud choruses.', '2024-01-01 00:00:00', '2024-01-01 00:00:00'),
  (2, 'Folk', 'Acoustic storytelling vibes.', '2024-01-02 00:00:00', '2024-01-02 00:00:00');

INSERT INTO albums (id, title, year, published_at, created_at, updated_at)
VALUES
  (1, 'Example Album', 2020, '2024-01-03 00:00:00', '2024-01-03 00:00:00', '2024-01-03 00:00:00'),
  (2, 'Midnight Echoes', 2023, '2024-01-04 00:00:00', '2024-01-04 00:00:00', '2024-01-04 00:00:00');

INSERT INTO albums_artist_links (id, album_id, artist_id) VALUES
  (1, 1, 1),
  (2, 2, 2);

INSERT INTO chords (id, name, quality, tones, created_at, updated_at)
VALUES
  (1, 'C', 'major', '["C","E","G"]', '2024-01-01 00:00:00', '2024-01-01 00:00:00'),
  (2, 'G', 'major', '["G","B","D"]', '2024-01-01 00:00:00', '2024-01-01 00:00:00'),
  (3, 'Am', 'minor', '["A","C","E"]', '2024-01-01 00:00:00', '2024-01-01 00:00:00'),
  (4, 'F', 'major', '["F","A","C"]', '2024-01-01 00:00:00', '2024-01-01 00:00:00');

INSERT INTO songs (id, title, lyrics_md, chords, key, bpm, published_at, created_at, updated_at)
VALUES
  (
    1,
    'My First Song',
    '# My First Song\n\nC           G\nHello from the chord book,\nAm          F\nSinging lines and hooks.\n\n**Chorus**\nC        G       Am      F\nLa-la-la, we play along today.',
    '[{"index":0,"chord":"C"},{"index":8,"chord":"G"},{"index":16,"chord":"Am"},{"index":24,"chord":"F"}]',
    'C',
    96,
    '2024-01-05 00:00:00',
    '2024-01-05 00:00:00',
    '2024-01-05 00:00:00'
  ),
  (
    2,
    'Starlit Roads',
    'Verse\nDm        Bb        F\nMidnight drives and whispered codes.\n\nChorus\nC           G           Am\nWe chase the echoes of the night.',
    '[{"index":0,"chord":"Dm"},{"index":12,"chord":"Bb"},{"index":18,"chord":"F"},{"index":34,"chord":"C"}]',
    'F',
    110,
    '2024-01-06 00:00:00',
    '2024-01-06 00:00:00',
    '2024-01-06 00:00:00'
  );

INSERT INTO songs_artist_links (id, song_id, artist_id) VALUES
  (1, 1, 1),
  (2, 2, 2);

INSERT INTO songs_genre_links (id, song_id, genre_id) VALUES
  (1, 1, 1),
  (2, 2, 2);

INSERT INTO songs_album_links (id, song_id, album_id) VALUES
  (1, 1, 1),
  (2, 2, 2);

INSERT INTO songs_owner_links (id, song_id, user_id) VALUES
  (1, 1, 1),
  (2, 2, 1);

COMMIT;
