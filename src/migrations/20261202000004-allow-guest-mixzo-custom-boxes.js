'use strict';

module.exports = {
  async up(queryInterface) {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      await queryInterface.sequelize.query(
        `
        ALTER TABLE mixzo_custom_boxes
          ALTER COLUMN user_id DROP NOT NULL;

        ALTER TABLE mixzo_custom_boxes
          ALTER COLUMN template_id DROP NOT NULL;

        ALTER TABLE mixzo_custom_boxes
          ADD COLUMN IF NOT EXISTS guest_token UUID NULL;

        CREATE INDEX IF NOT EXISTS mixzo_custom_boxes_guest_token_idx
          ON mixzo_custom_boxes (guest_token);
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
        DROP INDEX IF EXISTS mixzo_custom_boxes_guest_token_idx;
        ALTER TABLE mixzo_custom_boxes
          DROP COLUMN IF EXISTS guest_token;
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
