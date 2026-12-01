
const userRoleService = require('../../services/admin/user-role.service');
const activityLogService = require('../../services/admin/activity-log.service');

const assignRoleToUser = async (req, res, next) => {
  try {
    const assignment = await userRoleService.assignRoleToUser(
      req.params.userId,
      req.body.role_id,
      req.user.id
    );

    await activityLogService.createActivityLog({
      admin_user_id: req.user.id,
      action: 'CREATE',
      module: 'Admin Management',
      description: 'Assigned a role to a user',
      entity_type: 'UserRole',
      entity_id: assignment.id,
      new_values: {
        user_id: req.params.userId,
        role_id: req.body.role_id,
      },
      ip_address: req.ip,
      user_agent: req.get('user-agent'),
    });

    res.status(201).json({
      success: true,
      message: 'Role assigned to user successfully.',
      data: assignment,
    });
  } catch (error) {
    next(error);
  }
};

const getUserRoles = async (req, res, next) => {
  try {
    const roles = await userRoleService.getUserRoles(req.params.userId);

    res.status(200).json({
      success: true,
      data: roles,
    });
  } catch (error) {
    next(error);
  }
};

const removeRoleFromUser = async (req, res, next) => {
  try {
    const result = await userRoleService.removeRoleFromUser(
      req.params.userId,
      req.params.roleId
    );

    await activityLogService.createActivityLog({
      admin_user_id: req.user.id,
      action: 'DELETE',
      module: 'Admin Management',
      description: 'Removed a role from a user',
      entity_type: 'UserRole',
      old_values: result,
      ip_address: req.ip,
      user_agent: req.get('user-agent'),
    });

    res.status(200).json({
      success: true,
      message: 'Role removed from user successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  assignRoleToUser,
  getUserRoles,
  removeRoleFromUser,
};
