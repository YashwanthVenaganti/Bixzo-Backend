'use strict';

module.exports = {
  async up(queryInterface) {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      await queryInterface.sequelize.query(
        `
        ALTER TYPE "enum_users_account_type" ADD VALUE IF NOT EXISTS 'STAFF';

        CREATE TABLE IF NOT EXISTS user_permissions (
          id UUID PRIMARY KEY,
          user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
          assigned_by UUID NULL REFERENCES users(id) ON DELETE SET NULL,
          assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          UNIQUE (user_id, permission_id)
        );

        CREATE INDEX IF NOT EXISTS user_permissions_user_id_idx
          ON user_permissions (user_id);
        CREATE INDEX IF NOT EXISTS user_permissions_permission_id_idx
          ON user_permissions (permission_id);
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
        DROP TABLE IF EXISTS user_permissions;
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
