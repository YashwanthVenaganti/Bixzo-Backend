'use strict';

module.exports = {
  async up(queryInterface) {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      await queryInterface.sequelize.query(
        `
        CREATE TABLE IF NOT EXISTS testimonials (
          id UUID PRIMARY KEY,
          testimonial TEXT NOT NULL,
          customer_name VARCHAR(150) NOT NULL,
          organization VARCHAR(200) NULL,
          display_order INTEGER NOT NULL DEFAULT 0,
          is_active BOOLEAN NOT NULL DEFAULT true,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS testimonials_display_order_idx
          ON testimonials (display_order);
        CREATE INDEX IF NOT EXISTS testimonials_is_active_idx
          ON testimonials (is_active);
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
        DROP INDEX IF EXISTS testimonials_is_active_idx;
        DROP INDEX IF EXISTS testimonials_display_order_idx;
        DROP TABLE IF EXISTS testimonials;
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
