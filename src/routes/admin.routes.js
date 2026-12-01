const express = require('express');
const router = express.Router();

const roleController = require('../controllers/admin/role.controller');
const permissionController = require('../controllers/admin/permission.controller');
const userRoleController = require('../controllers/admin/user-role.controller');
const adminUserController = require('../controllers/admin/user.controller');
const activityLogController = require('../controllers/admin/activity-log.controller');

const { protect } = require('../middlewares/auth.middleware');
const { authorizePermission } = require('../middlewares/permission.middleware');
const { validate } = require('../middlewares/validate.middleware');

const {
  createRoleSchema,
  updateRoleSchema,
  roleIdSchema,
  roleListSchema,
  assignPermissionsSchema,
  rolePermissionParamsSchema,
} = require('../validators/admin/role.validator');

const {
  permissionIdSchema,
  permissionListSchema,
} = require('../validators/admin/permission.validator');

const {
  userIdSchema,
  userRoleParamsSchema,
  assignUserRoleSchema,
} = require('../validators/admin/user-role.validator');

const {
  createUserSchema,
  updateUserSchema,
  userListSchema,
  userIdParamSchema,
  assignUserPermissionsSchema,
  userPermissionParamsSchema,
} = require('../validators/admin/user.validator');

const {
  activityLogIdSchema,
  activityLogListSchema,
} = require('../validators/admin/activity-log.validator');

router.use(protect);

router.post(
  '/roles',
  authorizePermission('admin.roles.create'),
  validate(createRoleSchema),
  roleController.createRole
);

router.get(
  '/roles',
  authorizePermission('admin.roles.view'),
  validate(roleListSchema, 'query'),
  roleController.getAllRoles
);

router.get(
  '/roles/:id',
  authorizePermission('admin.roles.view'),
  validate(roleIdSchema, 'params'),
  roleController.getRoleById
);

router.put(
  '/roles/:id',
  authorizePermission('admin.roles.update'),
  validate(roleIdSchema, 'params'),
  validate(updateRoleSchema),
  roleController.updateRole
);

router.patch(
  '/roles/:id/deactivate',
  authorizePermission('admin.roles.update'),
  validate(roleIdSchema, 'params'),
  roleController.deactivateRole
);

router.delete(
  '/roles/:id',
  authorizePermission('admin.roles.delete'),
  validate(roleIdSchema, 'params'),
  roleController.deleteRole
);

router.get(
  '/roles/:id/permissions',
  authorizePermission('admin.roles.view'),
  validate(roleIdSchema, 'params'),
  roleController.getRolePermissions
);

router.post(
  '/roles/:id/permissions',
  authorizePermission('admin.roles.update'),
  validate(roleIdSchema, 'params'),
  validate(assignPermissionsSchema),
  roleController.assignPermissions(false)
);

router.put(
  '/roles/:id/permissions',
  authorizePermission('admin.roles.update'),
  validate(roleIdSchema, 'params'),
  validate(assignPermissionsSchema),
  roleController.assignPermissions(true)
);

router.delete(
  '/roles/:id/permissions/:permissionId',
  authorizePermission('admin.roles.update'),
  validate(rolePermissionParamsSchema, 'params'),
  roleController.removePermission
);

router.get(
  '/permissions/modules',
  authorizePermission('admin.permissions.view'),
  permissionController.getPermissionModules
);

router.get(
  '/permissions/sidebar',
  authorizePermission('admin.permissions.view'),
  permissionController.getSidebarPermissions
);

router.get(
  '/permissions',
  authorizePermission('admin.permissions.view'),
  validate(permissionListSchema, 'query'),
  permissionController.getAllPermissions
);

router.get(
  '/permissions/:id',
  authorizePermission('admin.permissions.view'),
  validate(permissionIdSchema, 'params'),
  permissionController.getPermissionById
);

router.delete(
  '/permissions/:id',
  authorizePermission('admin.permissions.delete'),
  validate(permissionIdSchema, 'params'),
  permissionController.deletePermission
);

router.post(
  '/users',
  authorizePermission('admin.users.create'),
  validate(createUserSchema),
  adminUserController.createUser
);

router.get(
  '/users',
  authorizePermission('admin.users.view'),
  validate(userListSchema, 'query'),
  adminUserController.getAllUsers
);

router.get(
  '/users/:id',
  authorizePermission('admin.users.view'),
  validate(userIdParamSchema, 'params'),
  adminUserController.getUserById
);

router.patch(
  '/users/:id',
  authorizePermission('admin.users.update'),
  validate(userIdParamSchema, 'params'),
  validate(updateUserSchema),
  adminUserController.updateUser
);

router.delete(
  '/users/:id',
  authorizePermission('admin.users.delete'),
  validate(userIdParamSchema, 'params'),
  adminUserController.deleteUser
);

router.get(
  '/users/:userId/permissions',
  authorizePermission('admin.users.view_roles'),
  validate(userIdSchema, 'params'),
  adminUserController.getUserPermissions
);

router.post(
  '/users/:userId/permissions',
  authorizePermission('admin.users.manage_permissions'),
  validate(userIdSchema, 'params'),
  validate(assignUserPermissionsSchema),
  adminUserController.assignUserPermissions(false)
);

router.put(
  '/users/:userId/permissions',
  authorizePermission('admin.users.manage_permissions'),
  validate(userIdSchema, 'params'),
  validate(assignUserPermissionsSchema),
  adminUserController.assignUserPermissions(true)
);

router.delete(
  '/users/:userId/permissions/:permissionId',
  authorizePermission('admin.users.manage_permissions'),
  validate(userPermissionParamsSchema, 'params'),
  adminUserController.removeUserPermission
);

router.post(
  '/users/:userId/roles',
  authorizePermission('admin.users.assign_role'),
  validate(userIdSchema, 'params'),
  validate(assignUserRoleSchema),
  userRoleController.assignRoleToUser
);

router.get(
  '/users/:userId/roles',
  authorizePermission('admin.users.view_roles'),
  validate(userIdSchema, 'params'),
  userRoleController.getUserRoles
);

router.delete(
  '/users/:userId/roles/:roleId',
  authorizePermission('admin.users.remove_role'),
  validate(userRoleParamsSchema, 'params'),
  userRoleController.removeRoleFromUser
);

router.get(
  '/activity-logs',
  authorizePermission('admin.activity_logs.view'),
  validate(activityLogListSchema, 'query'),
  activityLogController.getActivityLogs
);

router.get(
  '/activity-logs/:id',
  authorizePermission('admin.activity_logs.view'),
  validate(activityLogIdSchema, 'params'),
  activityLogController.getActivityLogById
);

module.exports = router;
