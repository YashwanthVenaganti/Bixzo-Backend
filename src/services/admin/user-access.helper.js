'use strict';

const { QueryTypes } = require('sequelize');
const { sequelize } = require('../../models');
const {
  SIDEBAR_ITEMS,
  expandEffectivePermissions,
  buildSidebarForPermissions,
  resolveSidebarKeysToCodes,
} = require('../../config/sidebar-permissions');

const ACCESS_CACHE_TTL_MS = 60 * 1000;
const ACCESS_CACHE_MAX_SIZE = 1000;
const accessProfileCache = new Map();

const invalidateUserAccessCache = (userId = null) => {
  if (!userId) {
    accessProfileCache.clear();
    return;
  }

  const prefix = `${userId}:`;
  for (const key of accessProfileCache.keys()) {
    if (key.startsWith(prefix)) {
      accessProfileCache.delete(key);
    }
  }
};

const getUserAccessProfile = async (userId, accountType) => {
  const cacheKey = `${userId}:${accountType || ''}`;
  const cached = accessProfileCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  const [roles, rolePermissions, directPermissions] = await Promise.all([
    sequelize.query(
      `
      SELECT r.id, r.name, r.code
      FROM user_roles ur
      INNER JOIN roles r ON r.id = ur.role_id
      WHERE ur.user_id = :userId
        AND r.is_active = true
      ORDER BY r.name ASC
      `,
      {
        replacements: { userId },
        type: QueryTypes.SELECT,
      }
    ),
    sequelize.query(
      `
      SELECT DISTINCT p.code
      FROM user_roles ur
      INNER JOIN roles r ON r.id = ur.role_id
      INNER JOIN role_permissions rp ON rp.role_id = r.id
      INNER JOIN permissions p ON p.id = rp.permission_id
      WHERE ur.user_id = :userId
        AND r.is_active = true
        AND p.is_active = true
      `,
      {
        replacements: { userId },
        type: QueryTypes.SELECT,
      }
    ),
    sequelize
      .query(
        `
        SELECT DISTINCT p.code
        FROM user_permissions up
        INNER JOIN permissions p ON p.id = up.permission_id
        WHERE up.user_id = :userId
          AND p.is_active = true
        `,
        {
          replacements: { userId },
          type: QueryTypes.SELECT,
        }
      )
      .catch(() => []),
  ]);

  const roleCodes = roles.map((r) => r.code);
  const rolePermissionCodes = rolePermissions.map((p) => p.code);
  const directPermissionCodes = directPermissions.map((p) => p.code);
  const combinedRawCodes = Array.from(
    new Set([...rolePermissionCodes, ...directPermissionCodes])
  );

  const hasSuperOrAdminRole = roleCodes.some((code) =>
    ['SUPER_ADMIN', 'ADMIN'].includes(code)
  );
  const hasExplicitPermissions = combinedRawCodes.length > 0;

const isFullAdmin =
    accountType === 'SUPER_ADMIN' ||
    accountType === 'ADMIN' ||
    hasSuperOrAdminRole;

  const allSidebarCodes = SIDEBAR_ITEMS.map((item) => item.permission_code);
  const effectivePermissions = expandEffectivePermissions(
    isFullAdmin
      ? Array.from(new Set([...combinedRawCodes, ...allSidebarCodes]))
      : combinedRawCodes
  );
  const isAdminPanelAccount = ['ADMIN', 'SUPER_ADMIN', 'STAFF'].includes(
    accountType
  );
  const sidebar =
    isFullAdmin || isAdminPanelAccount || hasExplicitPermissions
      ? buildSidebarForPermissions(effectivePermissions, isFullAdmin)
      : [];

  const profile = {
    roles,
    roleCodes,
    rolePermissionCodes,
    directPermissionCodes,
    effectivePermissions,
    sidebar,
    isFullAdmin,
  };

  if (accessProfileCache.size >= ACCESS_CACHE_MAX_SIZE) {
    const oldestKey = accessProfileCache.keys().next().value;
    if (oldestKey !== undefined) {
      accessProfileCache.delete(oldestKey);
    }
  }
  accessProfileCache.set(cacheKey, {
    value: profile,
    expiresAt: Date.now() + ACCESS_CACHE_TTL_MS,
  });

  return profile;
};

const resolvePermissionIds = async ({
  PermissionModel,
  permission_ids = [],
  sidebar_keys = [],
}) => {
  const { codes, invalidKeys } = resolveSidebarKeysToCodes(sidebar_keys);

  if (invalidKeys.length > 0) {
    const error = new Error(
      `Invalid sidebar keys: ${invalidKeys.join(', ')}`
    );
    error.statusCode = 400;
    throw error;
  }

  const resolvedIds = new Set(permission_ids);

  if (codes.length > 0) {
    const sidebarPerms = await PermissionModel.findAll({
      where: {
        code: codes,
        is_active: true,
      },
      attributes: ['id', 'code'],
    });

    if (sidebarPerms.length !== codes.length) {
      const found = new Set(sidebarPerms.map((p) => p.code));
      const missing = codes.filter((c) => !found.has(c));
      const error = new Error(
        `Sidebar permissions not seeded in database: ${missing.join(', ')}`
      );
      error.statusCode = 400;
      throw error;
    }

    for (const perm of sidebarPerms) {
      resolvedIds.add(perm.id);
    }
  }

  const finalIds = Array.from(resolvedIds);

  if (finalIds.length > 0) {
    const validCount = await PermissionModel.count({
      where: {
        id: finalIds,
        is_active: true,
      },
    });

    if (validCount !== finalIds.length) {
      const error = new Error('One or more permissions are invalid or inactive.');
      error.statusCode = 400;
      throw error;
    }
  }

  return finalIds;
};

module.exports = {
  getUserAccessProfile,
  invalidateUserAccessCache,
  resolvePermissionIds,
};
