
const { Op } = require('sequelize');
const { Delivery } = require('../models');

const createDelivery = async (data) => {
  const existingDelivery = await Delivery.findOne({
    where: { order_id: data.order_id },
  });

  if (existingDelivery) {
    throw new Error('A delivery already exists for this order.');
  }

  return Delivery.create(data);
};

const getAllDeliveries = async ({
  status,
  delivery_method,
  search,
  page = 1,
  limit = 20,
}) => {
  const where = {};

  if (status) {
    where.status = status;
  }

  if (delivery_method) {
    where.delivery_method = delivery_method;
  }

  if (search) {
    where[Op.or] = [
      { recipient_name: { [Op.iLike]: `%${search}%` } },
      { recipient_email: { [Op.iLike]: `%${search}%` } },
      { tracking_number: { [Op.iLike]: `%${search}%` } },
      { city: { [Op.iLike]: `%${search}%` } },
      { postal_code: { [Op.iLike]: `%${search}%` } },
    ];
  }

  return Delivery.findAndCountAll({
    where,
    order: [['created_at', 'DESC']],
    limit: Number(limit),
    offset: (Number(page) - 1) * Number(limit),
  });
};

const getDeliveryById = async (id) => {
  const delivery = await Delivery.findByPk(id);

  if (!delivery) {
    throw new Error('Delivery not found.');
  }

  return delivery;
};

const getDeliveryByTrackingNumber = async (trackingNumber) => {
  const delivery = await Delivery.findOne({
    where: { tracking_number: trackingNumber },
  });

  if (!delivery) {
    throw new Error('Delivery not found.');
  }

  return delivery;
};

const updateDelivery = async (id, data) => {
  const delivery = await getDeliveryById(id);

  await delivery.update(data);

  return delivery;
};

const updateDeliveryStatus = async (id, status) => {
  const delivery = await getDeliveryById(id);

  const updates = { status };

  if (status === 'SHIPPED' && !delivery.shipped_at) {
    updates.shipped_at = new Date();
  }

  if (status === 'DELIVERED') {
    updates.delivered_at = new Date();
  }

  if (status !== 'DELIVERED') {
    updates.delivered_at = null;
  }

  await delivery.update(updates);

  return delivery;
};

const deleteDelivery = async (id) => {
  const delivery = await getDeliveryById(id);

  await delivery.destroy();

  return delivery;
};

module.exports = {
  createDelivery,
  getAllDeliveries,
  getDeliveryById,
  getDeliveryByTrackingNumber,
  updateDelivery,
  updateDeliveryStatus,
  deleteDelivery,
};
