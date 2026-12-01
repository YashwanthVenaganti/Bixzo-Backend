'use strict';

const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');
const { Op } = require('sequelize');

const {
  sequelize,
  User,
  Role,
  Permission,
  UserRole,
  UserPermission,
} = require('../../models');
const {
  getUserAccessProfile,
  invalidateUserAccessCache,
  resolvePermissionIds,
} = require('./user-access.helper');

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const generateTemporaryPassword = () =>
  `Bixzo@${crypto.randomBytes(5).toString('hex')}`;

const sendCredentialsEmail = async ({
  email,
  firstName,
  password,
  roleNames,
}) => {
  if (
    !process.env.SMTP_HOST ||
    !process.env.SMTP_USER ||
    !process.env.SMTP_PASSWORD
  ) {
    throw createHttpError('Email SMTP configuration is missing', 500);
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  const loginUrl = process.env.FRONTEND_URL
    ? `${process.env.FRONTEND_URL.split(',')[0].trim()}/login`
    : null;

  const rolesLabel = roleNames.length > 0 ? roleNames.join(', ') : 'Staff';

  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: email,
    subject: 'Your BIXZO Admin Account Credentials',
    text: `Hello ${firstName},\n\nYour BIXZO account has been created.\nEmail: ${email}\nPassword: ${password}\nRole: ${rolesLabel}${loginUrl ? `\nLogin: ${loginUrl}` : ''}\n\nPlease change your password from Settings after logging in.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; border: 1px solid #eee; border-radius: 8px;">
        <h2 style="color: #590817; margin-top: 0;">Welcome to BIXZO</h2>
        <p>Hello ${firstName},</p>
        <p>An administrator has created your account. Here are your login credentials:</p>
        <div style="background: #f8f8f8; padding: 16px; border-radius: 6px; margin: 16px 0;">
          <p style="margin: 4px 0;"><strong>Email:</strong> ${email}</p>
          <p style="margin: 4px 0;"><strong>Password:</strong> ${password}</p>
          <p style="margin: 4px 0;"><strong>Assigned Role:</strong> ${rolesLabel}</p>
        </div>
        ${
          loginUrl
            ? `<p><a href="${loginUrl}" style="display:inline-block;background:#590817;color:#fff;padding:10px 18px;text-decoration:none;border-radius:5px;">Login to BIXZO Admin</a></p>`
            : ''
        }
        <p style="color: #666; font-size: 13px;">For security, please change your password after signing in via Settings.</p>
      </div>
    `,
  });
};

const sanitizeUser = (user) => ({
  id: user.id,
  first_name: user.first_name,
  last_name: user.last_name,
  email: user.email,
  phone: user.phone,
  account_type: user.account_type,
  status: user.status,
  last_login_at: user.last_login_at,
  created_at: user.created_at,
  updated_at: user.updated_at,
});

const createUser = async (data, assignedBy) => {
  const email = data.email.trim().toLowerCase();
  const phone = data.phone ? data.phone.trim() : null;

  const existing = await User.findOne({
    where: {
      [Op.or]: [{ email }, ...(phone ? [{ phone }] : [])],
    },
  });

  if (existing) {
    throw createHttpError('Email or phone number is already registered.', 409);
  }

  const requestedRoleIds = Array.from(
    new Set([
      ...(data.role_id ? [data.role_id] : []),
      ...(Array.isArray(data.role_ids) ? data.role_ids : []),
    ])
  );

  const roles = requestedRoleIds.length
    ? await Role.findAll({
        where: { id: requestedRoleIds, is_active: true },
      })
    : [];

  if (roles.length !== requestedRoleIds.length) {
    throw createHttpError('One or more roles are invalid or inactive.', 400);
  }

  if (roles.some((r) => r.code === 'SUPER_ADMIN')) {
    throw createHttpError(
      'Cannot assign SUPER_ADMIN role through user creation.',
      403
    );
  }

  const permissionIds = await resolvePermissionIds({
    PermissionModel: Permission,
    permission_ids: data.permission_ids || [],
    sidebar_keys: data.sidebar_keys || [],
  });

  let accountType = data.account_type;
  if (!accountType) {
    if (roles.some((r) => r.code === 'ADMIN')) {
      accountType = 'ADMIN';
    } else if (
      roles.length === 1 &&
      roles[0].code === 'CUSTOMER' &&
      permissionIds.length === 0
    ) {
      accountType = 'CUSTOMER';
    } else {
      accountType = 'STAFF';
    }
  }

  const plainPassword = data.password || generateTemporaryPassword();
  const passwordHash = await bcrypt.hash(plainPassword, 12);

  const createdUser = await sequelize.transaction(async (transaction) => {
    const user = await User.create(
      {
        first_name: data.first_name.trim(),
        last_name: data.last_name?.trim() || null,
        email,
        phone,
        password_hash: passwordHash,
        account_type: accountType,
        status: data.status || 'ACTIVE',
      },
      { transaction }
    );

    if (roles.length > 0) {
      await UserRole.bulkCreate(
        roles.map((role) => ({
          user_id: user.id,
          role_id: role.id,
          assigned_by: assignedBy,
        })),
        { transaction }
      );
    }

    if (permissionIds.length > 0) {
      await UserPermission.bulkCreate(
        permissionIds.map((permissionId) => ({
          user_id: user.id,
          permission_id: permissionId,
          assigned_by: assignedBy,
        })),
        { transaction }
      );
    }

    return user;
  });

  let emailSent = false;
  let emailError = null;

  if (data.send_credentials_email !== false) {
    try {
      await sendCredentialsEmail({
        email: createdUser.email,
        firstName: createdUser.first_name,
        password: plainPassword,
        roleNames: roles.map((r) => r.name),
      });
      emailSent = true;
    } catch (error) {
      emailError = error.message;
    }
  }

  const accessProfile = await getUserAccessProfile(
    createdUser.id,
    createdUser.account_type
  );

  return {
    user: sanitizeUser(createdUser),
    roles: accessProfile.roles,
    permissions: accessProfile.effectivePermissions,
    sidebar: accessProfile.sidebar,
    email_sent: emailSent,
    ...(emailError ? { email_error: emailError } : {}),
  };
};

const getAllUsers = async ({
  search,
  account_type,
  status,
  page = 1,
  limit = 20,
}) => {
  const where = {};

  if (account_type) where.account_type = account_type;
  if (status) where.status = status;

  if (search) {
    where[Op.or] = [
      { first_name: { [Op.iLike]: `%${search}%` } },
      { last_name: { [Op.iLike]: `%${search}%` } },
      { email: { [Op.iLike]: `%${search}%` } },
      { phone: { [Op.iLike]: `%${search}%` } },
    ];
  }

  const currentPage = Math.max(Number(page) || 1, 1);
  const pageSize = Math.min(Math.max(Number(limit) || 20, 1), 100);

  const result = await User.findAndCountAll({
    where,
    attributes: [
      'id',
      'first_name',
      'last_name',
      'email',
      'phone',
      'account_type',
      'status',
      'last_login_at',
      'created_at',
      'updated_at',
    ],
    include: [
      {
        model: UserRole,
        as: 'userRoles',
        include: [
          {
            model: Role,
            as: 'role',
            attributes: ['id', 'name', 'code'],
          },
        ],
      },
    ],
    order: [['created_at', 'DESC']],
    limit: pageSize,
    offset: (currentPage - 1) * pageSize,
    distinct: true,
  });

  return {
    rows: result.rows.map((u) => {
      const json = u.toJSON();
      return {
        ...sanitizeUser(json),
        roles: (json.userRoles || [])
          .map((ur) => ur.role)
          .filter(Boolean),
      };
    }),
    pagination: {
      total: result.count,
      page: currentPage,
      limit: pageSize,
      totalPages: Math.ceil(result.count / pageSize),
    },
  };
};

const getUserById = async (id) => {
  const user = await User.findByPk(id);
  if (!user) {
    throw createHttpError('User not found.', 404);
  }

  const accessProfile = await getUserAccessProfile(user.id, user.account_type);

  return {
    user: sanitizeUser(user),
    roles: accessProfile.roles,
    direct_permissions: accessProfile.directPermissionCodes,
    role_permissions: accessProfile.rolePermissionCodes,
    effective_permissions: accessProfile.effectivePermissions,
    sidebar: accessProfile.sidebar,
  };
};

const updateUser = async (id, data) => {
  const user = await User.findByPk(id);
  if (!user) {
    throw createHttpError('User not found.', 404);
  }

  if (data.email || data.phone) {
    const duplicate = await User.findOne({
      where: {
        id: { [Op.ne]: id },
        [Op.or]: [
          ...(data.email ? [{ email: data.email.trim().toLowerCase() }] : []),
          ...(data.phone ? [{ phone: data.phone.trim() }] : []),
        ],
      },
    });

    if (duplicate) {
      throw createHttpError('Email or phone is already in use.', 409);
    }
  }

  const payload = {};
  if (data.first_name !== undefined) payload.first_name = data.first_name.trim();
  if (data.last_name !== undefined) payload.last_name = data.last_name?.trim() || null;
  if (data.email !== undefined) payload.email = data.email.trim().toLowerCase();
  if (data.phone !== undefined) payload.phone = data.phone?.trim() || null;
  if (data.account_type !== undefined) payload.account_type = data.account_type;
  if (data.status !== undefined) payload.status = data.status;
  if (data.password !== undefined) {
    payload.password_hash = await bcrypt.hash(data.password, 12);
  }

  await user.update(payload);
  invalidateUserAccessCache(id);
  return sanitizeUser(user);
};

const deleteUser = async (id, currentAdminId) => {
  if (id === currentAdminId) {
    throw createHttpError('You cannot delete your own account.', 400);
  }

  const user = await User.findByPk(id);
  if (!user) {
    throw createHttpError('User not found.', 404);
  }

  if (user.account_type === 'SUPER_ADMIN') {
    throw createHttpError('Super Admin account cannot be deleted.', 403);
  }

  await user.destroy();
  invalidateUserAccessCache(id);
  return { id };
};

const getUserPermissions = async (userId) => {
  const user = await User.findByPk(userId);
  if (!user) {
    throw createHttpError('User not found.', 404);
  }

  const accessProfile = await getUserAccessProfile(user.id, user.account_type);
  const directAssignments = await UserPermission.findAll({
    where: { user_id: userId },
    include: [
      {
        model: Permission,
        as: 'permission',
        attributes: ['id', 'name', 'code', 'module'],
      },
    ],
  });

  return {
    user_id: user.id,
    roles: accessProfile.roles,
    direct_permissions: directAssignments
      .map((a) => a.permission)
      .filter(Boolean),
    role_permissions: accessProfile.rolePermissionCodes,
    effective_permissions: accessProfile.effectivePermissions,
    sidebar: accessProfile.sidebar,
  };
};

const assignUserPermissions = async (
  userId,
  { permission_ids = [], sidebar_keys = [], replace = false },
  assignedBy
) => {
  const user = await User.findByPk(userId);
  if (!user) {
    throw createHttpError('User not found.', 404);
  }

  const resolvedIds = await resolvePermissionIds({
    PermissionModel: Permission,
    permission_ids,
    sidebar_keys,
  });

  await sequelize.transaction(async (transaction) => {
    if (replace) {
      await UserPermission.destroy({
        where: { user_id: userId },
        transaction,
      });
    }

    if (resolvedIds.length > 0) {
      const existing = await UserPermission.findAll({
        where: {
          user_id: userId,
          permission_id: resolvedIds,
        },
        attributes: ['permission_id'],
        transaction,
      });

      const existingSet = new Set(existing.map((e) => e.permission_id));
      const newRows = resolvedIds
        .filter((pid) => !existingSet.has(pid))
        .map((pid) => ({
          user_id: userId,
          permission_id: pid,
          assigned_by: assignedBy,
        }));

      if (newRows.length > 0) {
        await UserPermission.bulkCreate(newRows, { transaction });
      }
    }
  });

  invalidateUserAccessCache(userId);

  return getUserPermissions(userId);
};

const removeUserPermission = async (userId, permissionId) => {
  const deleted = await UserPermission.destroy({
    where: {
      user_id: userId,
      permission_id: permissionId,
    },
  });

  if (!deleted) {
    throw createHttpError('User permission assignment not found.', 404);
  }

  invalidateUserAccessCache(userId);

  return { user_id: userId, permission_id: permissionId };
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
