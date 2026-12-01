
const { ContactEnquiry } = require('../models');

const createEnquiry = async (data) => {
  return ContactEnquiry.create(data);
};

const getAllEnquiries = async ({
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
    where[Op.or] = [
      { name: { [Op.iLike]: `%${search}%` } },
      { email: { [Op.iLike]: `%${search}%` } },
      { subject: { [Op.iLike]: `%${search}%` } },
    ];
  }

  return ContactEnquiry.findAndCountAll({
    where,
    order: [['created_at', 'DESC']],
    limit: Number(limit),
    offset: (Number(page) - 1) * Number(limit),
  });
};

const getEnquiryById = async (id) => {
  const enquiry = await ContactEnquiry.findByPk(id);

  if (!enquiry) {
    throw new Error('Contact enquiry not found.');
  }

  return enquiry;
};

const updateEnquiry = async (id, data) => {
  const enquiry = await getEnquiryById(id);

  await enquiry.update(data);

  return enquiry;
};

const deleteEnquiry = async (id) => {
  const enquiry = await getEnquiryById(id);

  await enquiry.destroy();

  return enquiry;
};

module.exports = {
  createEnquiry,
  getAllEnquiries,
  getEnquiryById,
  updateEnquiry,
  deleteEnquiry,
};
