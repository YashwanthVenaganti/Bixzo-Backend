const permissionService = require('../../services/admin/permission.service');
const activityLogService = require('../../services/admin/activity-log.service');

const getAllPermissions = async (req, res, next) => {
  try {
    const permissions = await permissionService.getAllPermissions(req.query);

    return res.status(200).json({
      success: true,
      message: 'Permissions retrieved successfully.',
      data: permissions,
    });
  } catch (error) {
    return next(error);
  }
};

const getPermissionModules = async (req, res, next) => {
  try {
    const modules = await permissionService.getPermissionModules();

    return res.status(200).json({
      success: true,
      message: 'Permission modules retrieved successfully.',
      data: modules.map((item) => item.module),
    });
  } catch (error) {
    return next(error);
  }
};

const getPermissionById = async (req, res, next) => {
  try {
    const permission = await permissionService.getPermissionById(
      req.params.id
    );

    return res.status(200).json({
      success: true,
      message: 'Permission retrieved successfully.',
      data: permission,
    });
  } catch (error) {
    return next(error);
  }
};

const getSidebarPermissions = async (req, res, next) => {
  try {
    const sidebar = await permissionService.getSidebarPermissions();

    return res.status(200).json({
      success: true,
      message: 'Sidebar permissions retrieved successfully.',
      data: sidebar,
    });
  } catch (error) {
    return next(error);
  }
};

const deletePermission = async (req, res, next) => {
  try {
    const deletedPermission = await permissionService.deletePermission(
      req.params.id
    );

    await activityLogService.createActivityLog({
      admin_user_id: req.user.id,
      action: 'DELETE',
      module: 'Admin Management',
      description: 'Deleted a permission',
      entity_type: 'Permission',
      entity_id: deletedPermission.id,
      old_values: deletedPermission,
      ip_address: req.ip,
      user_agent: req.get('user-agent'),
    });

    return res.status(200).json({
      success: true,
      message: 'Permission deleted successfully.',
      data: deletedPermission,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAllPermissions,
  getPermissionModules,
  getPermissionById,
  getSidebarPermissions,
  deletePermission,
};
