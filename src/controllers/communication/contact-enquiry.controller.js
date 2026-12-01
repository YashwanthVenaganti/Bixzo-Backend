
const enquiryService = require('../../services/contact-enquiry.service');

const createEnquiry = async (req, res, next) => {
  try {
    const enquiry = await enquiryService.createEnquiry(req.body);

    return res.status(201).json({
      success: true,
      message: 'Enquiry submitted successfully.',
      data: enquiry,
    });
  } catch (error) {
    next(error);
  }
};

const getAllEnquiries = async (req, res, next) => {
  try {
    const result = await enquiryService.getAllEnquiries(req.query);
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 20);

    return res.status(200).json({
      success: true,
      message: 'Enquiries retrieved successfully.',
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

const getEnquiryById = async (req, res, next) => {
  try {
    const enquiry = await enquiryService.getEnquiryById(
      req.params.id
    );

    return res.status(200).json({
      success: true,
      data: enquiry,
    });
  } catch (error) {
    next(error);
  }
};

const updateEnquiry = async (req, res, next) => {
  try {
    const enquiry = await enquiryService.updateEnquiry(
      req.params.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: 'Enquiry updated successfully.',
      data: enquiry,
    });
  } catch (error) {
    next(error);
  }
};

const deleteEnquiry = async (req, res, next) => {
  try {
    await enquiryService.deleteEnquiry(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Enquiry deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createEnquiry,
  getAllEnquiries,
  getEnquiryById,
  updateEnquiry,
  deleteEnquiry,
};
