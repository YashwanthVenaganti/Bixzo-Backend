const sessionService = require('../../services/session.service');

const getActiveSessions = async (req, res, next) => {
  try {
    const sessions = await sessionService.getActiveSessions(
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: 'Active sessions retrieved successfully',
      data: sessions,
    });
  } catch (error) {
    next(error);
  }
};

const getSessionById = async (req, res, next) => {
  try {
    const session = await sessionService.getSessionById(
      req.user.id,
      req.params.id
    );

    return res.status(200).json({
      success: true,
      message: 'Session retrieved successfully',
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

const revokeSession = async (req, res, next) => {
  try {
    const result = await sessionService.revokeSession(
      req.user.id,
      req.params.id
    );

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

const revokeOtherSessions = async (req, res, next) => {
  try {
    const result = await sessionService.revokeAllSessions(
      req.user.id,
      req.user.sessionId
    );

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

const revokeAllSessions = async (req, res, next) => {
  try {
    const result = await sessionService.revokeAllSessions(
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getActiveSessions,
  getSessionById,
  revokeSession,
  revokeOtherSessions,
  revokeAllSessions,
};
