'use strict';

const { randomUUID } = require('crypto');

const rolePermissionMap = {

  SUPER_ADMIN: '*',

ADMIN: '*',
};

module.exports = {
  async up(queryInterface) {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      const roles = await queryInterface.sequelize.query(
        'SELECT id, code FROM roles WHERE is_active = true',
        {
          type: queryInterface.sequelize.QueryTypes.SELECT,
          transaction,
        }
      );

      const permissions = await queryInterface.sequelize.query(
        'SELECT id, code FROM permissions WHERE is_active = true',
        {
          type: queryInterface.sequelize.QueryTypes.SELECT,
          transaction,
        }
      );

      const existingMappings = await queryInterface.sequelize.query(
        'SELECT role_id, permission_id FROM role_permissions',
        {
          type: queryInterface.sequelize.QueryTypes.SELECT,
          transaction,
        }
      );

      const roleMap = new Map(
        roles.map((role) => [role.code, role.id])
      );

      const permissionMap = new Map(
        permissions.map((permission) => [
          permission.code,
          permission.id,
        ])
      );

      const existingSet = new Set(
        existingMappings.map(
          (item) => `${item.role_id}:${item.permission_id}`
        )
      );

      const newMappings = [];

      for (const [roleCode, assignedPermissions] of Object.entries(
        rolePermissionMap
      )) {
        const roleId = roleMap.get(roleCode);

        if (!roleId) {
          throw new Error(`Role not found: ${roleCode}`);
        }

        const permissionCodes =
          assignedPermissions === '*'
            ? [...permissionMap.keys()]
            : assignedPermissions;

        for (const permissionCode of permissionCodes) {
          const permissionId = permissionMap.get(permissionCode);

          if (!permissionId) {
            throw new Error(
              `Permission not found: ${permissionCode}`
            );
          }

          const mappingKey = `${roleId}:${permissionId}`;

          if (!existingSet.has(mappingKey)) {
            newMappings.push({
              id: randomUUID(),
              role_id: roleId,
              permission_id: permissionId,
              assigned_by: null,
              assigned_at: new Date(),
              created_at: new Date(),
              updated_at: new Date(),
            });

            existingSet.add(mappingKey);
          }
        }
      }

      if (newMappings.length > 0) {
        await queryInterface.bulkInsert(
          'role_permissions',
          newMappings,
          { transaction }
        );
      }

      await transaction.commit();

      console.log(
        `Successfully assigned ${newMappings.length} role permissions.`
      );
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('role_permissions', null);
  },
};