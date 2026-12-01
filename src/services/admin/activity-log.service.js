
const { Op } = require('sequelize');
const { AdminActivityLog } = require('../../models');

const createActivityLog = async (data) => {
  return AdminActivityLog.create({
    admin_user_id: data.admin_user_id,
    action: data.action,
    module: data.module,
    description: data.description || null,
    entity_type: data.entity_type || null,
    entity_id: data.entity_id || null,
    old_values: data.old_values || null,
    new_values: data.new_values || null,
    ip_address: data.ip_address || null,
    user_agent: data.user_agent || null,
  });
};

const getActivityLogs = async ({
  admin_user_id,
  action,
  module,
  entity_type,
  from,
  to,
  page = 1,
  limit = 20,
}) => {
  const where = {};

  if (admin_user_id) where.admin_user_id = admin_user_id;
  if (action) where.action = action;
  if (module) where.module = module;
  if (entity_type) where.entity_type = entity_type;

  if (from || to) {
    where.created_at = {};

    if (from) where.created_at[Op.gte] = new Date(from);
    if (to) where.created_at[Op.lte] = new Date(to);
  }

  return AdminActivityLog.findAndCountAll({
    where,
    order: [['created_at', 'DESC']],
    limit: Number(limit),
    offset: (Number(page) - 1) * Number(limit),
  });
};

const getActivityLogById = async (id) => {
  const log = await AdminActivityLog.findByPk(id);

  if (!log) {
    throw new Error('Activity log not found.');
  }

  return log;
};

module.exports = {
  createActivityLog,
  getActivityLogs,
  getActivityLogById,
};
