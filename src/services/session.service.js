const {
  UserSession,
  RefreshToken,
} = require('../models');

const getActiveSessions = async (userId) => {
  return await UserSession.findAll({
    where: {
      user_id: userId,
      is_active: true,
      revoked_at: null,
    },
    attributes: {
      exclude: ['user_id'],
    },
    order: [['last_activity_at', 'DESC']],
  });
};

const getSessionById = async (userId, sessionId) => {
  const session = await UserSession.findOne({
    where: {
      id: sessionId,
      user_id: userId,
    },
    attributes: {
      exclude: ['user_id'],
    },
  });

  if (!session) {
    const error = new Error('Session not found');
    error.statusCode = 404;
    throw error;
  }

  return session;
};

const revokeSession = async (userId, sessionId) => {
  const transaction = await UserSession.sequelize.transaction();

  try {
    const session = await UserSession.findOne({
      where: {
        id: sessionId,
        user_id: userId,
        is_active: true,
      },
      transaction,
    });

    if (!session) {
      const error = new Error('Active session not found');
      error.statusCode = 404;
      throw error;
    }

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

    await transaction.commit();

    return {
      message: 'Session revoked successfully',
    };
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const revokeAllSessions = async (userId, currentSessionId = null) => {
  const transaction = await UserSession.sequelize.transaction();

  try {
    const sessionWhere = {
      user_id: userId,
      is_active: true,
    };

    const tokenWhere = {
      user_id: userId,
      revoked_at: null,
    };

    if (currentSessionId) {
      sessionWhere.id = { [require('sequelize').Op.ne]: currentSessionId };
      tokenWhere.session_id = {
        [require('sequelize').Op.ne]: currentSessionId,
      };
    }

    await UserSession.update(
      {
        is_active: false,
        revoked_at: new Date(),
      },
      {
        where: sessionWhere,
        transaction,
      }
    );

    await RefreshToken.update(
      { revoked_at: new Date() },
      {
        where: tokenWhere,
        transaction,
      }
    );

    await transaction.commit();

    return {
      message: currentSessionId
        ? 'Other sessions revoked successfully'
        : 'All sessions revoked successfully',
    };
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

module.exports = {
  getActiveSessions,
  getSessionById,
  revokeSession,
  revokeAllSessions,
};
