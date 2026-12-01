'use strict';

module.exports = {
  async up(queryInterface) {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      await queryInterface.sequelize.query(
        `
        ALTER TABLE product_boxes
          ADD COLUMN IF NOT EXISTS subcategory_id UUID NULL
            REFERENCES product_box_categories(id)
            ON UPDATE CASCADE
            ON DELETE SET NULL,
          ADD COLUMN IF NOT EXISTS sub_subcategory_id UUID NULL
            REFERENCES product_box_categories(id)
            ON UPDATE CASCADE
            ON DELETE SET NULL;

        CREATE INDEX IF NOT EXISTS product_boxes_category_id_idx
          ON product_boxes (category_id);

        CREATE INDEX IF NOT EXISTS product_boxes_subcategory_id_idx
          ON product_boxes (subcategory_id);

        CREATE INDEX IF NOT EXISTS product_boxes_sub_subcategory_id_idx
          ON product_boxes (sub_subcategory_id);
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
        DROP INDEX IF EXISTS product_boxes_sub_subcategory_id_idx;
        DROP INDEX IF EXISTS product_boxes_subcategory_id_idx;
        DROP INDEX IF EXISTS product_boxes_category_id_idx;

        ALTER TABLE product_boxes
          DROP COLUMN IF EXISTS sub_subcategory_id,
          DROP COLUMN IF EXISTS subcategory_id;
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
