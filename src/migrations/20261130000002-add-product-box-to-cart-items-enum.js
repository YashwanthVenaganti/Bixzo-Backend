'use strict';

module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM pg_type WHERE typname = 'enum_cart_items_item_type'
        ) THEN
          ALTER TYPE "enum_cart_items_item_type"
            ADD VALUE IF NOT EXISTS 'PRODUCT_BOX';
        END IF;
      END$$;
    `);
  },

  async down() {

  },
};
