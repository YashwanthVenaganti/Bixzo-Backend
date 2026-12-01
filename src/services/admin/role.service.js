
const { Op } = require('sequelize');
const {
  sequelize,
  Role,
  Permission,
  RolePermission,
  UserRole,
} = require('../../models');
const {
  resolvePermissionIds,
  invalidateUserAccessCache,
} = require('./user-access.helper');

const createRole = async (data, assignedBy = null) => {
  const existing = await Role.findOne({
    where: {
      [Op.or]: [
        { name: data.name },
        { code: data.code.toUpperCase() },
      ],
    },
  });

  if (existing) {
    throw new Error('Role name or code already exists.');
  }

  const resolvedPermissionIds = await resolvePermissionIds({
    PermissionModel: Permission,
    permission_ids: data.permission_ids || [],
    sidebar_keys: data.sidebar_keys || [],
  });

  const createdRole = await sequelize.transaction(async (transaction) => {
    const role = await Role.create(
      {
        name: data.name,
        code: data.code.toUpperCase(),
        description: data.description || null,
        is_system: false,
        is_active: data.is_active ?? true,
      },
      { transaction }
    );

    if (resolvedPermissionIds.length > 0) {
      await RolePermission.bulkCreate(
        resolvedPermissionIds.map((permissionId) => ({
          role_id: role.id,
          permission_id: permissionId,
          assigned_by: assignedBy,
        })),
        { transaction }
      );
    }

    return role;
  });

  return getRoleById(createdRole.id);
};

const getAllRoles = async ({ search, is_active, page = 1, limit = 10 }) => {
  const where = {};

  if (search) {
    where[Op.or] = [
      { name: { [Op.iLike]: `%${search}%` } },
      { code: { [Op.iLike]: `%${search}%` } },
    ];
  }

  if (is_active !== undefined) {
    where.is_active = is_active;
  }

  const offset = (Number(page) - 1) * Number(limit);

  return Role.findAndCountAll({
    where,
    order: [['created_at', 'DESC']],
    limit: Number(limit),
    offset,
  });
};

const getRoleById = async (id) => {
  const role = await Role.findByPk(id);

  if (!role) {
    throw new Error('Role not found.');
  }

  const rolePermissions = await RolePermission.findAll({
    where: { role_id: id },
    attributes: ['permission_id', 'assigned_by', 'assigned_at'],
  });

  const permissionIds = rolePermissions.map((item) => item.permission_id);

  const permissions = permissionIds.length
    ? await Permission.findAll({
        where: { id: permissionIds },
        order: [['module', 'ASC'], ['name', 'ASC']],
      })
    : [];

  return {
    ...role.toJSON(),
    permissions,
  };
};

const updateRole = async (id, data) => {
  const role = await Role.findByPk(id);

  if (!role) {
    throw new Error('Role not found.');
  }

  if (role.is_system) {
    throw new Error('System roles cannot be modified.');
  }

  if (data.code) {
    data.code = data.code.toUpperCase();
  }

  const duplicate = await Role.findOne({
    where: {
      id: { [Op.ne]: id },
      [Op.or]: [
        ...(data.name ? [{ name: data.name }] : []),
        ...(data.code ? [{ code: data.code }] : []),
      ],
    },
  });

  if (duplicate) {
    throw new Error('Another role already uses this name or code.');
  }

  await role.update(data);
  invalidateUserAccessCache();

  return role;
};

const deactivateRole = async (id) => {
  const role = await Role.findByPk(id);

  if (!role) {
    throw new Error('Role not found.');
  }

  if (role.is_system) {
    throw new Error('System roles cannot be deactivated.');
  }

  await role.update({ is_active: false });
  invalidateUserAccessCache();

  return role;
};

const deleteRole = async (id) => {
  const role = await Role.findByPk(id);

  if (!role) {
    throw new Error('Role not found.');
  }

  if (role.is_system) {
    throw new Error('System roles cannot be deleted.');
  }

  const assignedUsers = await UserRole.count({
    where: { role_id: id },
  });

  if (assignedUsers > 0) {
    throw new Error('Cannot delete a role assigned to users. Deactivate it instead.');
  }

  await Role.destroy({ where: { id } });
  invalidateUserAccessCache();

  return { id };
};

const assignPermissions = async (roleId, payload, assignedBy) => {
  const role = await Role.findByPk(roleId);

  if (!role) {
    throw new Error('Role not found.');
  }

  const input = Array.isArray(payload)
    ? { permission_ids: payload, sidebar_keys: [], replace: false }
    : payload || {};

  const resolvedIds = await resolvePermissionIds({
    PermissionModel: Permission,
    permission_ids: input.permission_ids || [],
    sidebar_keys: input.sidebar_keys || [],
  });

  await sequelize.transaction(async (transaction) => {
    if (input.replace) {
      await RolePermission.destroy({
        where: { role_id: roleId },
        transaction,
      });
    }

    if (resolvedIds.length > 0) {
      const existing = await RolePermission.findAll({
        where: {
          role_id: roleId,
          permission_id: resolvedIds,
        },
        attributes: ['permission_id'],
        transaction,
      });

      const existingIds = new Set(existing.map((item) => item.permission_id));

      const newAssignments = resolvedIds
        .filter((id) => !existingIds.has(id))
        .map((permissionId) => ({
          role_id: roleId,
          permission_id: permissionId,
          assigned_by: assignedBy,
        }));

      if (newAssignments.length) {
        await RolePermission.bulkCreate(newAssignments, { transaction });
      }
    }
  });

  invalidateUserAccessCache();

  return getRolePermissions(roleId);
};

const removePermission = async (roleId, permissionId) => {
  const deleted = await RolePermission.destroy({
    where: {
      role_id: roleId,
      permission_id: permissionId,
    },
  });

  if (!deleted) {
    throw new Error('Role permission assignment not found.');
  }

  invalidateUserAccessCache();

  return { role_id: roleId, permission_id: permissionId };
};

const getRolePermissions = async (roleId) => {
  const role = await Role.findByPk(roleId);

  if (!role) {
    throw new Error('Role not found.');
  }

  const assignments = await RolePermission.findAll({
    where: { role_id: roleId },
    attributes: ['permission_id', 'assigned_by', 'assigned_at'],
  });

  const permissionIds = assignments.map((item) => item.permission_id);

  const permissions = permissionIds.length
    ? await Permission.findAll({
        where: { id: permissionIds },
        order: [['module', 'ASC'], ['name', 'ASC']],
      })
    : [];

  return permissions;
};

module.exports = {
  createRole,
  getAllRoles,
  getRoleById,
  updateRole,
  deactivateRole,
  deleteRole,
  assignPermissions,
  removePermission,
  getRolePermissions,
};
