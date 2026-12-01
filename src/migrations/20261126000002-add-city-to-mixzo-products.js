'use strict';

module.exports = {
  async up(queryInterface) {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      await queryInterface.sequelize.query(
        `
        ALTER TABLE mixzo_products
          ADD COLUMN IF NOT EXISTS city VARCHAR(100) NULL;

        CREATE INDEX IF NOT EXISTS mixzo_products_city_idx
          ON mixzo_products (city);
        `,
        { transaction }
      );

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },

  async down(queryInterface) {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      await queryInterface.sequelize.query(
        `
        DROP INDEX IF EXISTS mixzo_products_city_idx;

        ALTER TABLE mixzo_products
          DROP COLUMN IF EXISTS city;
        `,
        { transaction }
      );

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },
};
