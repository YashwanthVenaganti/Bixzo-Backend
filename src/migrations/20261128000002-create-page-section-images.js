'use strict';

module.exports = {
  async up(queryInterface) {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      await queryInterface.sequelize.query(
        `
        CREATE TABLE IF NOT EXISTS page_section_images (
          id UUID PRIMARY KEY,
          section_id UUID NOT NULL REFERENCES page_sections(id) ON DELETE CASCADE,
          media_id UUID NULL,
          image_url VARCHAR(1000) NOT NULL,
          public_id VARCHAR(255) NULL,
          title VARCHAR(200) NULL,
          alt_text VARCHAR(255) NULL,
          caption VARCHAR(500) NULL,
          link_url VARCHAR(500) NULL,
          display_order INTEGER NOT NULL DEFAULT 0,
          is_active BOOLEAN NOT NULL DEFAULT true,
          created_by UUID NULL REFERENCES users(id) ON DELETE SET NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS page_section_images_section_id_idx
          ON page_section_images (section_id);
        CREATE INDEX IF NOT EXISTS page_section_images_display_order_idx
          ON page_section_images (display_order);
        CREATE INDEX IF NOT EXISTS page_section_images_is_active_idx
          ON page_section_images (is_active);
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
        DROP TABLE IF EXISTS page_section_images;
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
