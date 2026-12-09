'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { withAuthenticatedOwner } = require('./create-song-data');

test('assigns the authenticated user when the request omits owner', () => {
  assert.deepEqual(
    withAuthenticatedOwner({ title: 'Test song' }, 12),
    { title: 'Test song', owner: 12 }
  );
});

test('replaces a client-supplied owner with the authenticated user', () => {
  assert.deepEqual(
    withAuthenticatedOwner({ title: 'Test song', owner: { connect: [99] } }, 12),
    { title: 'Test song', owner: 12 }
  );
});
