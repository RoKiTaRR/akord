'use strict';

function withAuthenticatedOwner(data, userId) {
  return {
    ...data,
    owner: userId,
  };
}

module.exports = { withAuthenticatedOwner };
