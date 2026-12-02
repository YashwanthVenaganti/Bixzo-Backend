'use strict';

module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(`
      DO $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM pg_type WHERE typname = 'enum_orders_status'
        ) THEN
          ALTER TYPE "enum_orders_status"
            ADD VALUE IF NOT EXISTS 'NOT_DELIVERED';
        END IF;
      END$$;
    `);
  },

  async down() {
    // PostgreSQL ENUM values cannot be removed safely without recreating the type.
  },
};
