'use strict';

module.exports = {
  async beforeCreate(event) {
    const ownerId =
      event.state?.auth?.credentials?.id ??
      event.state?.user?.id;

    if (ownerId && !event.params.data.owner) {
      event.params.data.owner = ownerId;
    }
  },
};
