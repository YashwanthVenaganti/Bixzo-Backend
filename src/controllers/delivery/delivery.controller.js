const deliveryService = require('../../services/delivery.service');

const createDelivery = async (req, res, next) => {
  try {
    const delivery = await deliveryService.createDelivery(req.body);

    return res.status(201).json({
      success: true,
      message: 'Delivery created successfully.',
      data: delivery,
    });
  } catch (error) {
    next(error);
  }
};

const getAllDeliveries = async (req, res, next) => {
  try {
    const result = await deliveryService.getAllDeliveries(req.query);

    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 20);

    return res.status(200).json({
      success: true,
      message: 'Deliveries retrieved successfully.',
      data: result.rows,
      pagination: {
        total: result.count,
        page,
        limit,
        totalPages: Math.ceil(result.count / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

const getDeliveryById = async (req, res, next) => {
  try {
    const delivery = await deliveryService.getDeliveryById(
      req.params.id
    );

    return res.status(200).json({
      success: true,
      message: 'Delivery retrieved successfully.',
      data: delivery,
    });
  } catch (error) {
    next(error);
  }
};

const trackDelivery = async (req, res, next) => {
  try {
    const delivery = await deliveryService.getDeliveryByTrackingNumber(
      req.params.trackingNumber
    );

    return res.status(200).json({
      success: true,
      message: 'Delivery tracking details retrieved successfully.',
      data: {
        tracking_number: delivery.tracking_number,
        courier_name: delivery.courier_name,
        status: delivery.status,
        estimated_delivery_date: delivery.estimated_delivery_date,
        shipped_at: delivery.shipped_at,
        delivered_at: delivery.delivered_at,
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateDelivery = async (req, res, next) => {
  try {
    const delivery = await deliveryService.updateDelivery(
      req.params.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: 'Delivery updated successfully.',
      data: delivery,
    });
  } catch (error) {
    next(error);
  }
};

const updateDeliveryStatus = async (req, res, next) => {
  try {
    const delivery = await deliveryService.updateDeliveryStatus(
      req.params.id,
      req.body.status
    );

    return res.status(200).json({
      success: true,
      message: 'Delivery status updated successfully.',
      data: delivery,
    });
  } catch (error) {
    next(error);
  }
};

const deleteDelivery = async (req, res, next) => {
  try {
    await deliveryService.deleteDelivery(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Delivery deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createDelivery,
  getAllDeliveries,
  getDeliveryById,
  trackDelivery,
  updateDelivery,
  updateDeliveryStatus,
  deleteDelivery,
};
