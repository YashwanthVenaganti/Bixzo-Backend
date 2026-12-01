'use strict';

require('dotenv').config();

const { sequelize } = require('../models');

const roleSeeder = require('./20261119074343-default-roles');
const permissionSeeder = require('./20261119074348-default-permissions');
const rolePermissionSeeder = require('./20261119074725-assign-default-role-permissions');

const run = async () => {
  try {
    await sequelize.authenticate();

    console.log('Database connected.');

await sequelize.sync();

    console.log('Database synchronized.');

await roleSeeder.up(sequelize.getQueryInterface());

    console.log('Default roles seeded successfully.');

await permissionSeeder.up(sequelize.getQueryInterface());

    console.log('Default permissions seeded successfully.');

await rolePermissionSeeder.up(sequelize.getQueryInterface());

    console.log('Default role permissions assigned successfully.');

    console.log('All seeders executed successfully.');
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
};

run();

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('product_boxes', 'images', {
            type: Sequelize.JSONB,
            allowNull: false,
            defaultValue: [],
        });
    },

    async down(queryInterface) {
        await queryInterface.removeColumn('product_boxes', 'images');
    },
};

'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('product_boxes', 'subcategory', {
            type: Sequelize.STRING,
            allowNull: true,
        });

await queryInterface.changeColumn('product_boxes', 'subcategory', {
            type: Sequelize.STRING,
            allowNull: false,
        });

        await queryInterface.removeColumn('product_boxes', 'category_id');
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.addColumn('product_boxes', 'category_id', {
            type: Sequelize.UUID,
            allowNull: true,
        });

        await queryInterface.removeColumn('product_boxes', 'subcategory');
    },
};
