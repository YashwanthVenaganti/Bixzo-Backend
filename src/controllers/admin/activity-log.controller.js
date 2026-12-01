const activityLogService = require('../../services/admin/activity-log.service');

const getActivityLogs = async (req, res, next) => {
  try {
    const result = await activityLogService.getActivityLogs(req.query);

    return res.status(200).json({
      success: true,
      message: 'Activity logs retrieved successfully',
      data: result.rows,
      pagination: {
        total: result.count,
        page: Number(req.query.page || 1),
        limit: Number(req.query.limit || 20),
        totalPages: Math.ceil(
          result.count / Number(req.query.limit || 20)
        ),
      },
    });
  } catch (error) {
    next(error);
  }
};

const getActivityLogById = async (req, res, next) => {
  try {
    const log = await activityLogService.getActivityLogById(
      req.params.id
    );

    return res.status(200).json({
      success: true,
      message: 'Activity log retrieved successfully',
      data: log,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getActivityLogs,
  getActivityLogById,
};
