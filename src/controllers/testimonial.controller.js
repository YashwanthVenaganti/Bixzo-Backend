const testimonialService = require('../services/testimonial.service');

const createTestimonial = async (req, res, next) => {
  try {
    const testimonial = await testimonialService.createTestimonial(req.body);

    return res.status(201).json({
      success: true,
      message: 'Testimonial created successfully',
      data: testimonial,
    });
  } catch (error) {
    next(error);
  }
};

const getPublicTestimonials = async (req, res, next) => {
  try {
    const result = await testimonialService.getAllTestimonials(req.query, {
      publicOnly: true,
    });

    return res.status(200).json({
      success: true,
      data: result.testimonials,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

const getPublicTestimonialById = async (req, res, next) => {
  try {
    const testimonial = await testimonialService.getTestimonialById(
      req.params.id,
      { publicOnly: true }
    );

    return res.status(200).json({
      success: true,
      data: testimonial,
    });
  } catch (error) {
    next(error);
  }
};

const getAllTestimonials = async (req, res, next) => {
  try {
    const result = await testimonialService.getAllTestimonials(req.query);

    return res.status(200).json({
      success: true,
      data: result.testimonials,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

const getTestimonialById = async (req, res, next) => {
  try {
    const testimonial = await testimonialService.getTestimonialById(
      req.params.id
    );

    return res.status(200).json({
      success: true,
      data: testimonial,
    });
  } catch (error) {
    next(error);
  }
};

const updateTestimonial = async (req, res, next) => {
  try {
    const testimonial = await testimonialService.updateTestimonial(
      req.params.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: 'Testimonial updated successfully',
      data: testimonial,
    });
  } catch (error) {
    next(error);
  }
};

const deleteTestimonial = async (req, res, next) => {
  try {
    const result = await testimonialService.deleteTestimonial(req.params.id);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTestimonial,
  getPublicTestimonials,
  getPublicTestimonialById,
  getAllTestimonials,
  getTestimonialById,
  updateTestimonial,
  deleteTestimonial,
};
