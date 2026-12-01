'use strict';

module.exports = {
  async up(queryInterface) {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      await queryInterface.sequelize.query(
        `
        CREATE TABLE IF NOT EXISTS social_media (
          id UUID PRIMARY KEY,
          image_url VARCHAR(1000) NOT NULL,
          public_id VARCHAR(255) NULL,
          href VARCHAR(1000) NOT NULL,
          display_order INTEGER NOT NULL DEFAULT 0,
          is_active BOOLEAN NOT NULL DEFAULT true,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS social_media_display_order_idx
          ON social_media (display_order);
        CREATE INDEX IF NOT EXISTS social_media_is_active_idx
          ON social_media (is_active);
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
        DROP INDEX IF EXISTS social_media_is_active_idx;
        DROP INDEX IF EXISTS social_media_display_order_idx;
        DROP TABLE IF EXISTS social_media;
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
