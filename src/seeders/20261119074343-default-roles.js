'use strict';

const { randomUUID } = require('crypto');

const roles = [
  {
    id: randomUUID(),
    name: 'Super Admin',
    code: 'SUPER_ADMIN',
    description: 'Full access to all BIXZO administrative features.',
    is_system: true,
    is_active: true,
  },
  {
    id: randomUUID(),
    name: 'Admin',
    code: 'ADMIN',
    description: 'Full administrative access to all features.',
    is_system: true,
    is_active: true,
  },
  {
    id: randomUUID(),
    name: 'Customer',
    code: 'CUSTOMER',
    description: 'Default storefront customer role.',
    is_system: true,
    is_active: true,
  },
];

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    const existingRoles = await queryInterface.sequelize.query(
      'SELECT code FROM roles',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );

    const existingCodes = new Set(existingRoles.map((role) => role.code));

    const newRoles = roles
      .filter((role) => !existingCodes.has(role.code))
      .map((role) => ({
        ...role,
        created_at: now,
        updated_at: now,
      }));

    if (newRoles.length > 0) {
      await queryInterface.bulkInsert('roles', newRoles);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('roles', {
      code: [
        'SUPER_ADMIN',
        'ADMIN',
      ],
    });
  },
};