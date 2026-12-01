
const { Op } = require('sequelize');
const {
  sequelize,
  Permission,
  RolePermission,
  UserPermission,
} = require('../../models');
const { SIDEBAR_GROUPS } = require('../../config/sidebar-permissions');
const { invalidateUserAccessCache } = require('./user-access.helper');

const getAllPermissions = async ({ search, module, is_active }) => {
  const where = {};

  if (search) {
    where[Op.or] = [
      { name: { [Op.iLike]: `%${search}%` } },
      { code: { [Op.iLike]: `%${search}%` } },
    ];
  }

  if (module) {
    where.module = module;
  }

  if (is_active !== undefined) {
    where.is_active = is_active;
  }

  return Permission.findAll({
    where,
    order: [['module', 'ASC'], ['name', 'ASC']],
  });
};

const getPermissionModules = async () => {
  return Permission.findAll({
    attributes: ['module'],
    group: ['module'],
    order: [['module', 'ASC']],
  });
};

const getPermissionById = async (id) => {
  const permission = await Permission.findByPk(id);

  if (!permission) {
    throw new Error('Permission not found.');
  }

  return permission;
};

const getSidebarPermissions = async () => {
  const sidebarPerms = await Permission.findAll({
    where: { module: 'SIDEBAR', is_active: true },
    attributes: ['id', 'code', 'name'],
  });

  const byCode = new Map(sidebarPerms.map((p) => [p.code, p.id]));

  return SIDEBAR_GROUPS.map((group) => ({
    group: group.group,
    items: group.items.map((item) => ({
      key: item.key,
      label: item.label,
      path: item.path,
      icon: item.icon,
      permission_code: item.permission_code,
      permission_id: byCode.get(item.permission_code) || null,
    })),
  }));
};

const deletePermission = async (id) => {
  const permission = await Permission.findByPk(id);

  if (!permission) {
    const error = new Error('Permission not found.');
    error.statusCode = 404;
    throw error;
  }

  const deletedSnapshot = {
    id: permission.id,
    name: permission.name,
    code: permission.code,
    module: permission.module,
  };

  await sequelize.transaction(async (transaction) => {
    await RolePermission.destroy({
      where: { permission_id: id },
      transaction,
    });

    await UserPermission.destroy({
      where: { permission_id: id },
      transaction,
    });

    await permission.destroy({ transaction });
  });

  invalidateUserAccessCache();

  return deletedSnapshot;
};

module.exports = {
  getAllPermissions,
  getPermissionModules,
  getPermissionById,
  getSidebarPermissions,
  deletePermission,
};
