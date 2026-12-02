'use strict';

module.exports = {
  async up(queryInterface) {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      await queryInterface.sequelize.query(
        `
        DO $$
        BEGIN
          IF NOT EXISTS (
            SELECT 1 FROM pg_type WHERE typname = 'enum_customized_product_boxes_status'
          ) THEN
            CREATE TYPE "enum_customized_product_boxes_status" AS ENUM (
              'ACTIVE',
              'ADDED_TO_CART',
              'ORDERED',
              'CANCELLED'
            );
          END IF;
        END$$;

        CREATE TABLE IF NOT EXISTS customized_product_boxes (
          id UUID PRIMARY KEY,
          user_id UUID NOT NULL REFERENCES users(id) ON UPDATE CASCADE ON DELETE CASCADE,
          product_box_id UUID NOT NULL REFERENCES product_boxes(id) ON UPDATE CASCADE ON DELETE CASCADE,
          base_price NUMERIC(12, 2) NOT NULL DEFAULT 0,
          removed_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
          extra_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
          total_price NUMERIC(12, 2) NOT NULL DEFAULT 0,
          status "enum_customized_product_boxes_status" NOT NULL DEFAULT 'ACTIVE',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS customized_product_boxes_user_box_status_idx
          ON customized_product_boxes (user_id, product_box_id, status);

        CREATE INDEX IF NOT EXISTS customized_product_boxes_product_box_id_idx
          ON customized_product_boxes (product_box_id);

        CREATE TABLE IF NOT EXISTS customized_product_box_items (
          id UUID PRIMARY KEY,
          customized_product_box_id UUID NOT NULL REFERENCES customized_product_boxes(id) ON UPDATE CASCADE ON DELETE CASCADE,
          product_id UUID NOT NULL REFERENCES products(id) ON UPDATE CASCADE ON DELETE CASCADE,
          quantity INTEGER NOT NULL DEFAULT 1,
          original_quantity INTEGER NOT NULL DEFAULT 0,
          unit_price NUMERIC(12, 2) NOT NULL DEFAULT 0,
          line_total NUMERIC(12, 2) NOT NULL DEFAULT 0,
          is_extra BOOLEAN NOT NULL DEFAULT false,
          sort_order INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE UNIQUE INDEX IF NOT EXISTS customized_product_box_items_box_product_unique
          ON customized_product_box_items (customized_product_box_id, product_id);

        CREATE INDEX IF NOT EXISTS customized_product_box_items_product_id_idx
          ON customized_product_box_items (product_id);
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
        DROP TABLE IF EXISTS customized_product_box_items;
        DROP TABLE IF EXISTS customized_product_boxes;
        DROP TYPE IF EXISTS "enum_customized_product_boxes_status";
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
