'use strict';

module.exports = {
  async up(queryInterface) {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      await queryInterface.sequelize.query(
        `
        ALTER TABLE carts
          ADD COLUMN IF NOT EXISTS checkout_details JSONB NOT NULL DEFAULT '{}'::jsonb;

        ALTER TABLE orders
          ADD COLUMN IF NOT EXISTS delivery_date DATE NULL,
          ADD COLUMN IF NOT EXISTS delivery_time_slot VARCHAR(100) NULL;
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
        ALTER TABLE carts
          DROP COLUMN IF EXISTS checkout_details;

        ALTER TABLE orders
          DROP COLUMN IF EXISTS delivery_date,
          DROP COLUMN IF EXISTS delivery_time_slot;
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
