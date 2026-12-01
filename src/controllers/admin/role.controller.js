
const roleService = require('../../services/admin/role.service');
const activityLogService = require('../../services/admin/activity-log.service');

const logActivity = (req, action, description, entityId, oldValues = null, newValues = null) => {
  return activityLogService.createActivityLog({
    admin_user_id: req.user.id,
    action,
    module: 'Admin Management',
    description,
    entity_type: 'Role',
    entity_id: entityId,
    old_values: oldValues,
    new_values: newValues,
    ip_address: req.ip,
    user_agent: req.get('user-agent'),
  });
};

const createRole = async (req, res, next) => {
  try {
    const role = await roleService.createRole(req.body, req.user.id);

    await logActivity(
      req,
      'CREATE',
      'Created a new role',
      role.id,
      null,
      role
    );

    res.status(201).json({
      success: true,
      message: 'Role created successfully.',
      data: role,
    });
  } catch (error) {
    next(error);
  }
};

const getAllRoles = async (req, res, next) => {
  try {
    const result = await roleService.getAllRoles(req.query);

    res.status(200).json({
      success: true,
      data: result.rows,
      pagination: {
        total: result.count,
        page: Number(req.query.page || 1),
        limit: Number(req.query.limit || 10),
        totalPages: Math.ceil(
          result.count / Number(req.query.limit || 10)
        ),
      },
    });
  } catch (error) {
    next(error);
  }
};

const getRoleById = async (req, res, next) => {
  try {
    const role = await roleService.getRoleById(req.params.id);

    res.status(200).json({
      success: true,
      data: role,
    });
  } catch (error) {
    next(error);
  }
};

const updateRole = async (req, res, next) => {
  try {
    const oldRole = await roleService.getRoleById(req.params.id);
    const role = await roleService.updateRole(req.params.id, req.body);

    await logActivity(
      req,
      'UPDATE',
      'Updated role details',
      role.id,
      oldRole,
      role.toJSON()
    );

    res.status(200).json({
      success: true,
      message: 'Role updated successfully.',
      data: role,
    });
  } catch (error) {
    next(error);
  }
};

const deactivateRole = async (req, res, next) => {
  try {
    const role = await roleService.deactivateRole(req.params.id);

    await logActivity(
      req,
      'UPDATE',
      'Deactivated a role',
      role.id,
      null,
      { is_active: false }
    );

    res.status(200).json({
      success: true,
      message: 'Role deactivated successfully.',
      data: role,
    });
  } catch (error) {
    next(error);
  }
};

const deleteRole = async (req, res, next) => {
  try {
    const result = await roleService.deleteRole(req.params.id);

    await logActivity(
      req,
      'DELETE',
      'Deleted a role',
      result.id
    );

    res.status(200).json({
      success: true,
      message: 'Role deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

const assignPermissions = (forceReplace = false) => async (req, res, next) => {
  try {
    const payload = {
      ...req.body,
      replace: forceReplace ? true : Boolean(req.body.replace),
    };

    const result = await roleService.assignPermissions(
      req.params.id,
      payload,
      req.user.id
    );

    await logActivity(
      req,
      'UPDATE',
      'Assigned permissions to a role',
      req.params.id,
      null,
      payload
    );

    res.status(200).json({
      success: true,
      message: 'Permissions assigned successfully.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getRolePermissions = async (req, res, next) => {
  try {
    const permissions = await roleService.getRolePermissions(req.params.id);

    res.status(200).json({
      success: true,
      data: permissions,
    });
  } catch (error) {
    next(error);
  }
};

const removePermission = async (req, res, next) => {
  try {
    const result = await roleService.removePermission(
      req.params.id,
      req.params.permissionId
    );

    await logActivity(
      req,
      'UPDATE',
      'Removed a permission from a role',
      req.params.id,
      null,
      result
    );

    res.status(200).json({
      success: true,
      message: 'Permission removed from role successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRole,
  getAllRoles,
  getRoleById,
  updateRole,
  deactivateRole,
  deleteRole,
  assignPermissions,
  getRolePermissions,
  removePermission,
};
