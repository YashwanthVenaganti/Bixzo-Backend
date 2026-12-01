'use strict';

module.exports = {
  async up(queryInterface) {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      await queryInterface.sequelize.query(
        `
        ALTER TABLE product_boxes
          ADD COLUMN IF NOT EXISTS sub_subcategory VARCHAR(150) NULL;

        CREATE INDEX IF NOT EXISTS product_boxes_sub_subcategory_idx
          ON product_boxes (sub_subcategory);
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
        DROP INDEX IF EXISTS product_boxes_sub_subcategory_idx;

        ALTER TABLE product_boxes
          DROP COLUMN IF EXISTS sub_subcategory;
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
