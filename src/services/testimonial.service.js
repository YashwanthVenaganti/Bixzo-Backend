const { Op } = require('sequelize');
const { Testimonial } = require('../models');

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const createTestimonial = async (data) => {
  return Testimonial.create({
    testimonial: data.testimonial,
    customer_name: data.customer_name,
    organization: data.organization || null,
    display_order: data.display_order ?? 0,
    is_active: data.is_active ?? true,
  });
};

const getAllTestimonials = async (query = {}, { publicOnly = false } = {}) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 20, 1), 100);
  const offset = (page - 1) * limit;

  const where = {};

  if (publicOnly) {
    where.is_active = true;
  } else if (query.is_active !== undefined) {
    where.is_active = query.is_active === 'true' || query.is_active === true;
  }

  if (query.search) {
    where[Op.or] = [
      { customer_name: { [Op.iLike]: `%${query.search}%` } },
      { organization: { [Op.iLike]: `%${query.search}%` } },
      { testimonial: { [Op.iLike]: `%${query.search}%` } },
    ];
  }

  const { count, rows } = await Testimonial.findAndCountAll({
    where,
    limit,
    offset,
    order: [
      ['display_order', 'ASC'],
      ['created_at', 'DESC'],
    ],
  });

  return {
    testimonials: rows,
    pagination: {
      totalItems: count,
      currentPage: page,
      pageSize: limit,
      totalPages: Math.ceil(count / limit),
    },
  };
};

const getTestimonialById = async (id, { publicOnly = false } = {}) => {
  const where = { id };
  if (publicOnly) {
    where.is_active = true;
  }

  const testimonial = await Testimonial.findOne({ where });
  if (!testimonial) {
    throw createHttpError('Testimonial not found', 404);
  }

  return testimonial;
};

const updateTestimonial = async (id, data) => {
  const record = await getTestimonialById(id);

  const payload = {};
  const allowedFields = [
    'testimonial',
    'customer_name',
    'organization',
    'display_order',
    'is_active',
  ];

  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      payload[field] =
        field === 'organization' && data[field] === '' ? null : data[field];
    }
  }

  await record.update(payload);
  return record;
};

const deleteTestimonial = async (id) => {
  const record = await getTestimonialById(id);
  await record.destroy();
  return { message: 'Testimonial deleted successfully' };
};

module.exports = {
  createTestimonial,
  getAllTestimonials,
  getTestimonialById,
  updateTestimonial,
  deleteTestimonial,
};
