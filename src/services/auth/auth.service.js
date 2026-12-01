const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { Op } = require('sequelize');

const {
  User,
  UserSession,
  RefreshToken,
  Role,
  UserRole,
} = require('../../models');
const { getUserAccessProfile } = require('../admin/user-access.helper');

const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

const generateAccessToken = (user, sessionId) => {
  if (!process.env.JWT_ACCESS_SECRET) {
    throw new Error('JWT_ACCESS_SECRET is not configured');
  }

  return jwt.sign(
    {
      sub: user.id,
      sessionId,
      accountType: user.account_type,
    },
    process.env.JWT_ACCESS_SECRET,
    {
      expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    }
  );
};

const generateRefreshToken = () =>
  crypto.randomBytes(48).toString('hex');

const createSession = async (user, deviceInfo = {}, transaction) => {
  const sessionExpiresAt = new Date(
    Date.now() + 30 * 24 * 60 * 60 * 1000
  );

  const session = await UserSession.create(
    {
      user_id: user.id,
      device_name: deviceInfo.device_name || null,
      device_type: deviceInfo.device_type || 'OTHER',
      browser: deviceInfo.browser || null,
      operating_system: deviceInfo.operating_system || null,
      ip_address: deviceInfo.ip_address || null,
      user_agent: deviceInfo.user_agent || null,
      last_activity_at: new Date(),
      expires_at: sessionExpiresAt,
      is_active: true,
    },
    { transaction }
  );

  const refreshToken = generateRefreshToken();

  await RefreshToken.create(
    {
      user_id: user.id,
      session_id: session.id,
      token_hash: hashToken(refreshToken),
      expires_at: sessionExpiresAt,
    },
    { transaction }
  );

  return {
    session,
    accessToken: generateAccessToken(user, session.id),
    refreshToken,
  };
};

const register = async (data) => {
    const email = data.email.trim().toLowerCase();
    const phone = data.phone ? data.phone.trim() : null;

    const accountType = data.account_type || 'CUSTOMER';

    if (!['CUSTOMER', 'ADMIN', 'SUPER_ADMIN'].includes(accountType)) {
        const error = new Error('Invalid account type');
        error.statusCode = 400;
        throw error;
    }

    if (accountType === 'SUPER_ADMIN') {
        const existingSuperAdmin = await User.findOne({
            where: { account_type: 'SUPER_ADMIN' },
        });

        const existingSuperAdminRole = await UserRole.findOne({
            include: [
                {
                    model: Role,
                    as: 'role',
                    where: { code: 'SUPER_ADMIN' },
                    required: true,
                },
            ],
        });

        if (existingSuperAdmin || existingSuperAdminRole) {
            const error = new Error(
                'A Super Admin is already registered. Only one Super Admin can be registered.'
            );
            error.statusCode = 409;
            throw error;
        }
    }

    const conditions = [{ email }];

    if (phone) {
        conditions.push({ phone });
    }

    const existingUser = await User.findOne({
        where: {
            [Op.or]: conditions,
        },
    });

    if (existingUser) {
        const error = new Error(
            'Email or phone number is already registered'
        );
        error.statusCode = 409;
        throw error;
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    const transaction = await User.sequelize.transaction();

    try {
        const user = await User.create(
            {
                first_name: data.first_name.trim(),
                last_name: data.last_name?.trim() || null,
                email,
                phone,
                password_hash: passwordHash,
                account_type: accountType,
                status: 'ACTIVE',
            },
            { transaction }
        );

        if (accountType === 'SUPER_ADMIN' || accountType === 'ADMIN') {
            const roleCode = accountType;
            let role = await Role.findOne({
                where: { code: roleCode },
                transaction,
            });

            if (!role) {
                role = await Role.create(
                    {
                        name: roleCode === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin',
                        code: roleCode,
                        description:
                            roleCode === 'SUPER_ADMIN'
                                ? 'Full access to all BIXZO administrative features.'
                                : 'Administrative access with full permissions.',
                        is_system: true,
                        is_active: true,
                    },
                    { transaction }
                );
            }

            await UserRole.create(
                {
                    user_id: user.id,
                    role_id: role.id,
                    assigned_by: user.id,
                },
                { transaction }
            );
        }

        await transaction.commit();

        return {
            id: user.id,
            first_name: user.first_name,
            last_name: user.last_name,
            email: user.email,
            phone: user.phone,
            account_type: user.account_type,
            status: user.status,
        };
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
};

const login = async (data, deviceInfo = {}) => {
  const identifier = data.identifier.trim();

const isEmail = identifier.includes('@');

  const user = await User.findOne({
    where: isEmail
      ? {
        email: identifier.toLowerCase(),
      }
      : {
        phone: identifier,
      },
  });

  if (!user) {
    const error = new Error('Invalid email/phone or password');
    error.statusCode = 401;
    throw error;
  }

  const passwordMatches = await bcrypt.compare(
    data.password,
    user.password_hash
  );

  if (!passwordMatches) {
    const error = new Error('Invalid email/phone or password');
    error.statusCode = 401;
    throw error;
  }

  if (user.status !== 'ACTIVE') {
    const error = new Error('Your account is not active.');
    error.statusCode = 403;
    throw error;
  }

  const transaction = await User.sequelize.transaction();

  try {
    const tokens = await createSession(
      user,
      deviceInfo,
      transaction
    );

    await user.update(
      {
        last_login_at: new Date(),
      },
      { transaction }
    );

    await transaction.commit();

    const accessProfile = await getUserAccessProfile(
      user.id,
      user.account_type
    );

    return {
      user: {
        id: user.id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        phone: user.phone,
        account_type: user.account_type,
        roles: accessProfile.roleCodes,
        permissions: accessProfile.effectivePermissions,
        sidebar: accessProfile.sidebar,
      },
      permissions: accessProfile.effectivePermissions,
      sidebar: accessProfile.sidebar,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      sessionId: tokens.session.id,
    };
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const refreshAccessToken = async (rawRefreshToken) => {
  if (!rawRefreshToken) {
    const error = new Error('Refresh token is required');
    error.statusCode = 401;
    throw error;
  }

  const storedToken = await RefreshToken.findOne({
    where: {
      token_hash: hashToken(rawRefreshToken),
      revoked_at: null,
      expires_at: { [Op.gt]: new Date() },
    },
  });

  if (!storedToken) {
    const error = new Error('Invalid or expired refresh token');
    error.statusCode = 401;
    throw error;
  }

  const transaction = await User.sequelize.transaction();

  try {
    const user = await User.findByPk(storedToken.user_id, {
      transaction,
    });

    const session = await UserSession.findByPk(storedToken.session_id, {
      transaction,
    });

    if (
      !user ||
      user.status !== 'ACTIVE' ||
      !session ||
      !session.is_active ||
      session.revoked_at ||
      session.expires_at <= new Date()
    ) {
      const error = new Error('Session is no longer active');
      error.statusCode = 401;
      throw error;
    }

const newRefreshToken = generateRefreshToken();

    const newTokenRecord = await RefreshToken.create(
      {
        user_id: user.id,
        session_id: session.id,
        token_hash: hashToken(newRefreshToken),
        expires_at: storedToken.expires_at,
      },
      { transaction }
    );

    await storedToken.update(
      {
        revoked_at: new Date(),
        replaced_by_token_id: newTokenRecord.id,
      },
      { transaction }
    );

    await session.update(
      { last_activity_at: new Date() },
      { transaction }
    );

    const accessToken = generateAccessToken(user, session.id);

    await transaction.commit();

    return {
      accessToken,
      refreshToken: newRefreshToken,
    };
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const logout = async (userId, sessionId) => {
  const transaction = await User.sequelize.transaction();

  try {
    const session = await UserSession.findOne({
      where: {
        id: sessionId,
        user_id: userId,
        is_active: true,
      },
      transaction,
    });

    if (session) {
      await session.update(
        {
          is_active: false,
          revoked_at: new Date(),
        },
        { transaction }
      );

      await RefreshToken.update(
        { revoked_at: new Date() },
        {
          where: {
            user_id: userId,
            session_id: sessionId,
            revoked_at: null,
          },
          transaction,
        }
      );
    }

    await transaction.commit();

    return { message: 'Logged out successfully' };
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const getMe = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: [
      'id',
      'first_name',
      'last_name',
      'email',
      'phone',
      'account_type',
      'status',
      'last_login_at',
    ],
  });

  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  const accessProfile = await getUserAccessProfile(
    user.id,
    user.account_type
  );

  return {
    user: {
      id: user.id,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      phone: user.phone,
      account_type: user.account_type,
      status: user.status,
      last_login_at: user.last_login_at,
      roles: accessProfile.roleCodes,
    },
    roles: accessProfile.roles,
    permissions: accessProfile.effectivePermissions,
    sidebar: accessProfile.sidebar,
  };
};

module.exports = {
  register,
  login,
  getMe,
  refreshAccessToken,
  logout,
};
