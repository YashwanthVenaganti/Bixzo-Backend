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
            SELECT 1 FROM pg_type WHERE typname = 'enum_newsletter_templates_status'
          ) THEN
            CREATE TYPE "enum_newsletter_templates_status" AS ENUM ('DRAFT', 'ACTIVE', 'ARCHIVED');
          END IF;
        END$$;

        CREATE TABLE IF NOT EXISTS newsletter_templates (
          id UUID PRIMARY KEY,
          name VARCHAR(150) NOT NULL,
          subject VARCHAR(255) NOT NULL,
          html_content TEXT NOT NULL,
          text_content TEXT NULL,
          status "enum_newsletter_templates_status" NOT NULL DEFAULT 'ACTIVE',
          created_by UUID NULL REFERENCES users(id) ON DELETE SET NULL,
          last_sent_at TIMESTAMPTZ NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS newsletter_templates_status_idx
          ON newsletter_templates (status);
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
        DROP INDEX IF EXISTS newsletter_templates_status_idx;
        DROP TABLE IF EXISTS newsletter_templates;
        DROP TYPE IF EXISTS "enum_newsletter_templates_status";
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
