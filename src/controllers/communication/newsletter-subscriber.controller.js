
const subscriberService = require(
  '../../services/newsletter-subscriber.service'
);

const subscribe = async (req, res, next) => {
  try {
    const subscriber = await subscriberService.subscribe(
      req.body.email
    );

    return res.status(201).json({
      success: true,
      message: 'Newsletter subscription successful.',
      data: subscriber,
    });
  } catch (error) {
    next(error);
  }
};

const getAllSubscribers = async (req, res, next) => {
  try {
    const result = await subscriberService.getAllSubscribers(
      req.query
    );

    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 20);

    return res.status(200).json({
      success: true,
      message: 'Subscribers retrieved successfully.',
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

const getSubscriberById = async (req, res, next) => {
  try {
    const subscriber = await subscriberService.getSubscriberById(
      req.params.id
    );

    return res.status(200).json({
      success: true,
      data: subscriber,
    });
  } catch (error) {
    next(error);
  }
};

const unsubscribe = async (req, res, next) => {
  try {
    const subscriber = await subscriberService.unsubscribe(
      req.params.id
    );

    return res.status(200).json({
      success: true,
      message: 'Subscriber unsubscribed successfully.',
      data: subscriber,
    });
  } catch (error) {
    next(error);
  }
};

const deleteSubscriber = async (req, res, next) => {
  try {
    await subscriberService.deleteSubscriber(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Subscriber deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  subscribe,
  getAllSubscribers,
  getSubscriberById,
  unsubscribe,
  deleteSubscriber,
};
