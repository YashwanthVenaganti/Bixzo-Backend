'use strict';

const adminUserService = require('../../services/admin/user.service');
const activityLogService = require('../../services/admin/activity-log.service');

const createUser = async (req, res, next) => {
  try {
    const result = await adminUserService.createUser(req.body, req.user.id);

    await activityLogService.createActivityLog({
      admin_user_id: req.user.id,
      action: 'CREATE',
      module: 'Admin Management',
      description: 'Created a user and sent credentials',
      entity_type: 'User',
      entity_id: result.user.id,
      new_values: {
        email: result.user.email,
        account_type: result.user.account_type,
        roles: result.roles.map((r) => r.code),
      },
      ip_address: req.ip,
      user_agent: req.get('user-agent'),
    });

    return res.status(201).json({
      success: true,
      message: result.email_sent
        ? 'User created and credentials sent via email.'
        : 'User created successfully.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const result = await adminUserService.getAllUsers(req.query);

    return res.status(200).json({
      success: true,
      data: result.rows,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const result = await adminUserService.getUserById(req.params.id);

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const result = await adminUserService.updateUser(req.params.id, req.body);

    await activityLogService.createActivityLog({
      admin_user_id: req.user.id,
      action: 'UPDATE',
      module: 'Admin Management',
      description: 'Updated user account',
      entity_type: 'User',
      entity_id: result.id,
      new_values: {
        email: result.email,
        account_type: result.account_type,
        status: result.status,
      },
      ip_address: req.ip,
      user_agent: req.get('user-agent'),
    });

    return res.status(200).json({
      success: true,
      message: 'User updated successfully.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const result = await adminUserService.deleteUser(
      req.params.id,
      req.user.id
    );

    await activityLogService.createActivityLog({
      admin_user_id: req.user.id,
      action: 'DELETE',
      module: 'Admin Management',
      description: 'Deleted a user',
      entity_type: 'User',
      entity_id: result.id,
      ip_address: req.ip,
      user_agent: req.get('user-agent'),
    });

    return res.status(200).json({
      success: true,
      message: 'User deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

const getUserPermissions = async (req, res, next) => {
  try {
    const result = await adminUserService.getUserPermissions(req.params.userId);

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const assignUserPermissions = (forceReplace = false) => {
  return async (req, res, next) => {
    try {
      const payload = {
        ...req.body,
        replace: forceReplace ? true : Boolean(req.body.replace),
      };

      const result = await adminUserService.assignUserPermissions(
        req.params.userId,
        payload,
        req.user.id
      );

      await activityLogService.createActivityLog({
        admin_user_id: req.user.id,
        action: 'UPDATE',
        module: 'Admin Management',
        description: 'Updated user permissions',
        entity_type: 'UserPermission',
        entity_id: req.params.userId,
        new_values: payload,
        ip_address: req.ip,
        user_agent: req.get('user-agent'),
      });

      return res.status(200).json({
        success: true,
        message: 'User permissions updated successfully.',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
};

const removeUserPermission = async (req, res, next) => {
  try {
    const result = await adminUserService.removeUserPermission(
      req.params.userId,
      req.params.permissionId
    );

    await activityLogService.createActivityLog({
      admin_user_id: req.user.id,
      action: 'DELETE',
      module: 'Admin Management',
      description: 'Removed a direct permission from user',
      entity_type: 'UserPermission',
      old_values: result,
      ip_address: req.ip,
      user_agent: req.get('user-agent'),
    });

    return res.status(200).json({
      success: true,
      message: 'Permission removed from user successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getUserPermissions,
  assignUserPermissions,
  removeUserPermission,
};
