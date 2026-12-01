const { getUserAccessProfile } = require('../services/admin/user-access.helper');

const authorizePermission = (permissionCode) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
      }

      if (!['ADMIN', 'SUPER_ADMIN', 'STAFF'].includes(req.user.account_type)) {
        return res.status(403).json({
          success: false,
          message: 'Admin access required',
        });
      }

      if (req.user.status && req.user.status !== 'ACTIVE') {
        return res.status(403).json({
          success: false,
          message: 'Admin account is unavailable',
        });
      }

      if (
        req.user.account_type === 'SUPER_ADMIN' ||
        req.user.account_type === 'ADMIN'
      ) {
        return next();
      }

      const access = await getUserAccessProfile(
        req.user.id,
        req.user.account_type
      );

      if (access.isFullAdmin) {
        return next();
      }

      if (!access.effectivePermissions.includes(permissionCode)) {
        return res.status(403).json({
          success: false,
          message: 'You do not have permission to perform this action',
        });
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

module.exports = { authorizePermission };
