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
            SELECT 1 FROM pg_type WHERE typname = 'enum_guest_carts_status'
          ) THEN
            CREATE TYPE "enum_guest_carts_status" AS ENUM (
              'ACTIVE',
              'CONVERTED',
              'ABANDONED'
            );
          END IF;

          IF NOT EXISTS (
            SELECT 1 FROM pg_type WHERE typname = 'enum_guest_cart_items_item_type'
          ) THEN
            CREATE TYPE "enum_guest_cart_items_item_type" AS ENUM (
              'BIXZO_PRODUCT',
              'PRODUCT_BOX',
              'MIXZO_PRODUCT',
              'MIXZO_CUSTOM_BOX'
            );
          END IF;
        END$$;

        CREATE TABLE IF NOT EXISTS guest_carts (
          id UUID PRIMARY KEY,
          guest_token UUID NOT NULL UNIQUE,
          status "enum_guest_carts_status" NOT NULL DEFAULT 'ACTIVE',
          converted_user_id UUID NULL REFERENCES users(id) ON UPDATE CASCADE ON DELETE SET NULL,
          expires_at TIMESTAMPTZ NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS guest_carts_status_idx
          ON guest_carts (status);

        CREATE TABLE IF NOT EXISTS guest_cart_items (
          id UUID PRIMARY KEY,
          guest_cart_id UUID NOT NULL REFERENCES guest_carts(id) ON UPDATE CASCADE ON DELETE CASCADE,
          item_type "enum_guest_cart_items_item_type" NOT NULL,
          reference_id UUID NOT NULL,
          quantity INTEGER NOT NULL DEFAULT 1,
          unit_price NUMERIC(12, 2) NOT NULL,
          line_total NUMERIC(12, 2) NOT NULL,
          item_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS guest_cart_items_guest_cart_id_idx
          ON guest_cart_items (guest_cart_id);

        CREATE INDEX IF NOT EXISTS guest_cart_items_type_ref_idx
          ON guest_cart_items (item_type, reference_id);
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
        DROP TABLE IF EXISTS guest_cart_items;
        DROP TABLE IF EXISTS guest_carts;
        DROP TYPE IF EXISTS "enum_guest_cart_items_item_type";
        DROP TYPE IF EXISTS "enum_guest_carts_status";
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
