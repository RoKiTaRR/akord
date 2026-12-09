'use strict';

module.exports = {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/*{ strapi }*/) {},

 /**
  * An asynchronous bootstrap function that runs before
  * your application gets started.
  *
  * This gives you an opportunity to set up your data model,
  * run jobs, or perform some special logic.
  */
  async bootstrap({ strapi }) {
    // Ensure the authenticated role can create/update/delete songs (and access /my/songs)
    const role = await strapi.query('plugin::users-permissions.role').findOne({
      where: { type: 'authenticated' },
    });

    if (!role) {
      strapi.log.warn('Authenticated role not found; skipping permission sync');
      return;
    }

    const roleService = strapi.service('plugin::users-permissions.role');
    const roleWithPerms = await roleService.findOne(role.id);
    const perms = roleWithPerms.permissions || {};

    const allow = (scope, controller, action) => {
      perms[scope] ??= { controllers: {} };
      perms[scope].controllers ??= {};
      perms[scope].controllers[controller] ??= {};
      perms[scope].controllers[controller][action] = {
        enabled: true,
        policy: '',
      };
    };

    ['create', 'update', 'delete', 'me', 'setPublication'].forEach((action) =>
      allow('api::song', 'song', action)
    );

    await roleService.updateRole(role.id, { permissions: perms });
    strapi.log.info('Permissions synced for authenticated role (song CRUD + /my/songs)');
  },
};
