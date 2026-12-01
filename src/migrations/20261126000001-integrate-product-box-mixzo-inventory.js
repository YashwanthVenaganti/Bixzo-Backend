'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      await queryInterface.sequelize.query(
        `
        DO $$
        BEGIN
          IF NOT EXISTS (
            SELECT 1 FROM pg_type WHERE typname = 'enum_inventories_product_type'
          ) THEN
            CREATE TYPE "enum_inventories_product_type" AS ENUM (
              'PRODUCT',
              'PRODUCT_BOX',
              'MIXZO_PRODUCT'
            );
          END IF;
        END$$;
        `,
        { transaction }
      );

      await queryInterface.sequelize.query(
        `
        ALTER TABLE inventories
          ADD COLUMN IF NOT EXISTS product_type "enum_inventories_product_type" NOT NULL DEFAULT 'PRODUCT',
          ADD COLUMN IF NOT EXISTS product_box_id UUID NULL REFERENCES product_boxes(id) ON UPDATE CASCADE ON DELETE CASCADE,
          ADD COLUMN IF NOT EXISTS mixzo_product_id UUID NULL REFERENCES mixzo_products(id) ON UPDATE CASCADE ON DELETE CASCADE;
        `,
        { transaction }
      );

      await queryInterface.changeColumn(
        'inventories',
        'product_id',
        {
          type: Sequelize.UUID,
          allowNull: true,
        },
        { transaction }
      );

      await queryInterface.sequelize.query(
        `
        DROP INDEX IF EXISTS inventory_product_variant_warehouse_unique;
        `,
        { transaction }
      );

      await queryInterface.sequelize.query(
        `
        CREATE INDEX IF NOT EXISTS inventory_product_type_idx
          ON inventories (product_type);

        CREATE UNIQUE INDEX IF NOT EXISTS inventory_product_with_variant_warehouse_unique
          ON inventories (product_id, product_variant_id, warehouse_id)
          WHERE product_id IS NOT NULL AND product_variant_id IS NOT NULL;

        CREATE UNIQUE INDEX IF NOT EXISTS inventory_product_no_variant_warehouse_unique
          ON inventories (product_id, warehouse_id)
          WHERE product_id IS NOT NULL AND product_variant_id IS NULL;

        CREATE UNIQUE INDEX IF NOT EXISTS inventory_product_box_warehouse_unique
          ON inventories (product_box_id, warehouse_id)
          WHERE product_box_id IS NOT NULL;

        CREATE UNIQUE INDEX IF NOT EXISTS inventory_mixzo_product_warehouse_unique
          ON inventories (mixzo_product_id, warehouse_id)
          WHERE mixzo_product_id IS NOT NULL;
        `,
        { transaction }
      );

      await queryInterface.sequelize.query(
        `
        ALTER TABLE inventories
          DROP CONSTRAINT IF EXISTS inventories_single_product_reference_check;

        ALTER TABLE inventories
          ADD CONSTRAINT inventories_single_product_reference_check CHECK (
            (
              product_type = 'PRODUCT'
              AND product_id IS NOT NULL
              AND product_box_id IS NULL
              AND mixzo_product_id IS NULL
            )
            OR (
              product_type = 'PRODUCT_BOX'
              AND product_box_id IS NOT NULL
              AND product_id IS NULL
              AND mixzo_product_id IS NULL
              AND product_variant_id IS NULL
            )
            OR (
              product_type = 'MIXZO_PRODUCT'
              AND mixzo_product_id IS NOT NULL
              AND product_id IS NULL
              AND product_box_id IS NULL
              AND product_variant_id IS NULL
            )
          );
        `,
        { transaction }
      );

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },

  async down(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      await queryInterface.sequelize.query(
        `
        ALTER TABLE inventories
          DROP CONSTRAINT IF EXISTS inventories_single_product_reference_check;

        DROP INDEX IF EXISTS inventory_product_type_idx;
        DROP INDEX IF EXISTS inventory_product_with_variant_warehouse_unique;
        DROP INDEX IF EXISTS inventory_product_no_variant_warehouse_unique;
        DROP INDEX IF EXISTS inventory_product_box_warehouse_unique;
        DROP INDEX IF EXISTS inventory_mixzo_product_warehouse_unique;

        DELETE FROM inventories WHERE product_id IS NULL;
        `,
        { transaction }
      );

      await queryInterface.changeColumn(
        'inventories',
        'product_id',
        {
          type: Sequelize.UUID,
          allowNull: false,
        },
        { transaction }
      );

      await queryInterface.sequelize.query(
        `
        ALTER TABLE inventories
          DROP COLUMN IF EXISTS product_box_id,
          DROP COLUMN IF EXISTS mixzo_product_id,
          DROP COLUMN IF EXISTS product_type;

        DROP TYPE IF EXISTS "enum_inventories_product_type";

        CREATE UNIQUE INDEX IF NOT EXISTS inventory_product_variant_warehouse_unique
          ON inventories (product_id, product_variant_id, warehouse_id);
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
