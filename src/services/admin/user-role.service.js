
const { Op } = require('sequelize');
const { User, Role, UserRole } = require('../../models');
const { invalidateUserAccessCache } = require('./user-access.helper');

const assignRoleToUser = async (userId, roleId, assignedBy) => {
  const user = await User.findByPk(userId);
  if (!user) {
    throw new Error('User not found.');
  }

  const role = await Role.findByPk(roleId);
  if (!role || !role.is_active) {
    throw new Error('Role not found or inactive.');
  }

  const existing = await UserRole.findOne({
    where: {
      user_id: userId,
      role_id: roleId,
    },
  });

  if (existing) {
    throw new Error('This role is already assigned to the user.');
  }

  if (role.code === 'SUPER_ADMIN') {
    const superAdminRoleCount = await UserRole.count({
      include: [{
        model: Role,
        as: 'role',
        where: { code: 'SUPER_ADMIN' },
        required: true,
      }],
    });

    const superAdminUserCount = await User.count({
      where: {
        account_type: 'SUPER_ADMIN',
        id: { [Op.ne]: userId },
      },
    });

    if (superAdminRoleCount > 0 || superAdminUserCount > 0) {
      throw new Error('Only one Super Admin is allowed in the system.');
    }
  }

  const assignment = await UserRole.create({
    user_id: userId,
    role_id: roleId,
    assigned_by: assignedBy,
  });

  if (['SUPER_ADMIN', 'ADMIN'].includes(role.code) && user.account_type !== role.code) {
    await user.update({ account_type: role.code });
  }

  invalidateUserAccessCache(userId);

  return assignment;
};

const removeRoleFromUser = async (userId, roleId) => {
  const assignment = await UserRole.findOne({
    where: {
      user_id: userId,
      role_id: roleId,
    },
  });

  if (!assignment) {
    throw new Error('User role assignment not found.');
  }

  const role = await Role.findByPk(roleId);

  if (role?.code === 'SUPER_ADMIN') {
    const superAdminCount = await UserRole.count({
      include: [{
        model: Role,
        as: 'role',
        where: { code: 'SUPER_ADMIN' },
        required: true,
      }],
    });

    if (superAdminCount <= 1) {
      throw new Error('Cannot remove the last SUPER_ADMIN assignment.');
    }
  }

  await assignment.destroy();
  invalidateUserAccessCache(userId);

  return { user_id: userId, role_id: roleId };
};

const getUserRoles = async (userId) => {
  const user = await User.findByPk(userId);

  if (!user) {
    throw new Error('User not found.');
  }

  const assignments = await UserRole.findAll({
    where: { user_id: userId },
    attributes: ['id', 'role_id', 'assigned_by', 'assigned_at'],
  });

  const roleIds = assignments.map((item) => item.role_id);

  const roles = roleIds.length
    ? await Role.findAll({
        where: { id: roleIds },
        order: [['name', 'ASC']],
      })
    : [];

  return roles;
};

module.exports = {
  assignRoleToUser,
  removeRoleFromUser,
  getUserRoles,
};
