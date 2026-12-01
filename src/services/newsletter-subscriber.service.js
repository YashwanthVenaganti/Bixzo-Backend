
const { NewsletterSubscriber } = require('../models');

const subscribe = async (email) => {
  const normalizedEmail = email.toLowerCase().trim();

  const existing = await NewsletterSubscriber.findOne({
    where: { email: normalizedEmail },
  });

  if (existing) {
    if (existing.status === 'SUBSCRIBED') {
      throw new Error('This email is already subscribed.');
    }

    await existing.update({
      status: 'SUBSCRIBED',
      subscribed_at: new Date(),
      unsubscribed_at: null,
    });

    return existing;
  }

  return NewsletterSubscriber.create({
    email: normalizedEmail,
  });
};

const getAllSubscribers = async ({
  status,
  search,
  page = 1,
  limit = 20,
}) => {
  const { Op } = require('sequelize');
  const where = {};

  if (status) {
    where.status = status;
  }

  if (search) {
    where.email = { [Op.iLike]: `%${search}%` };
  }

  return NewsletterSubscriber.findAndCountAll({
    where,
    order: [['created_at', 'DESC']],
    limit: Number(limit),
    offset: (Number(page) - 1) * Number(limit),
  });
};

const getSubscriberById = async (id) => {
  const subscriber = await NewsletterSubscriber.findByPk(id);

  if (!subscriber) {
    throw new Error('Newsletter subscriber not found.');
  }

  return subscriber;
};

const unsubscribe = async (id) => {
  const subscriber = await getSubscriberById(id);

  await subscriber.update({
    status: 'UNSUBSCRIBED',
    unsubscribed_at: new Date(),
  });

  return subscriber;
};

const deleteSubscriber = async (id) => {
  const subscriber = await getSubscriberById(id);

  await subscriber.destroy();

  return subscriber;
};

module.exports = {
  subscribe,
  getAllSubscribers,
  getSubscriberById,
  unsubscribe,
  deleteSubscriber,
};
