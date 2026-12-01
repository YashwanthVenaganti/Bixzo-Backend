const { Op } = require('sequelize');
const { Page, PageSection, PageSectionImage } = require('../models');

const createPage = async (data, userId) => {
  const existingPage = await Page.findOne({
    where: { slug: data.slug },
  });

  if (existingPage) {
    const error = new Error('A page with this slug already exists');
    error.statusCode = 409;
    throw error;
  }

  return Page.create({
    ...data,
    created_by: userId,
    updated_by: userId,
  });
};

const getAllPages = async (query = {}) => {
  const {
    search,
    status,
    page_type,
    is_homepage,
    page = 1,
    limit = 10,
  } = query;

  const currentPage = Math.max(Number(page) || 1, 1);
  const pageSize = Math.min(Math.max(Number(limit) || 10, 1), 100);
  const offset = (currentPage - 1) * pageSize;

  const where = {};

  if (search) {
    where[Op.or] = [
      { title: { [Op.iLike]: `%${search}%` } },
      { slug: { [Op.iLike]: `%${search}%` } },
    ];
  }

  if (status) where.status = status;
  if (page_type) where.page_type = page_type;

  if (is_homepage !== undefined) {
    where.is_homepage = is_homepage === 'true';
  }

  const { count, rows } = await Page.findAndCountAll({
    where,
    limit: pageSize,
    offset,
    order: [['created_at', 'DESC']],
  });

  return {
    pages: rows,
    pagination: {
      totalItems: count,
      currentPage,
      pageSize,
      totalPages: Math.ceil(count / pageSize),
    },
  };
};

const getPageById = async (id) => {
  const page = await Page.findByPk(id, {
    include: [
      {
        model: PageSection,
        as: 'sections',
        separate: true,
        order: [['display_order', 'ASC']],
        include: [
          {
            model: PageSectionImage,
            as: 'images',
            separate: true,
            order: [
              ['display_order', 'ASC'],
              ['created_at', 'ASC'],
            ],
          },
        ],
      },
    ],
  });

  if (!page) {
    const error = new Error('Page not found');
    error.statusCode = 404;
    throw error;
  }

  return page;
};

const getPublicPage = async ({ slug, isHomepage = false }) => {
  const where = { status: 'PUBLISHED' };
  if (isHomepage) {
    where.is_homepage = true;
  } else {
    where.slug = slug;
  }

  const page = await Page.findOne({
    where,
    include: [
      {
        model: PageSection,
        as: 'sections',
        where: { is_active: true },
        required: false,
        separate: true,
        order: [['display_order', 'ASC']],
        include: [
          {
            model: PageSectionImage,
            as: 'images',
            where: { is_active: true },
            required: false,
            separate: true,
            order: [
              ['display_order', 'ASC'],
              ['created_at', 'ASC'],
            ],
          },
        ],
      },
    ],
  });

  if (!page) {
    const error = new Error('Published page not found');
    error.statusCode = 404;
    throw error;
  }

  return page;
};

const updatePage = async (id, data, userId) => {
  const page = await Page.findByPk(id);

  if (!page) {
    const error = new Error('Page not found');
    error.statusCode = 404;
    throw error;
  }

  if (data.slug && data.slug !== page.slug) {
    const existingPage = await Page.findOne({
      where: {
        slug: data.slug,
        id: { [Op.ne]: id },
      },
    });

    if (existingPage) {
      const error = new Error('A page with this slug already exists');
      error.statusCode = 409;
      throw error;
    }
  }

  await page.update({
    ...data,
    updated_by: userId,
  });

  return page;
};

const deletePage = async (id) => {
  const page = await Page.findByPk(id);

  if (!page) {
    const error = new Error('Page not found');
    error.statusCode = 404;
    throw error;
  }

  await page.destroy();

  return { message: 'Page deleted successfully' };
};

const publishPage = async (id, userId) => {
  const page = await Page.findByPk(id);

  if (!page) {
    const error = new Error('Page not found');
    error.statusCode = 404;
    throw error;
  }

  await page.update({
    status: 'PUBLISHED',
    published_at: new Date(),
    updated_by: userId,
  });

  return page;
};

const unpublishPage = async (id, userId) => {
  const page = await Page.findByPk(id);

  if (!page) {
    const error = new Error('Page not found');
    error.statusCode = 404;
    throw error;
  }

  await page.update({
    status: 'DRAFT',
    published_at: null,
    updated_by: userId,
  });

  return page;
};

module.exports = {
  createPage,
  getAllPages,
  getPageById,
  getPublicPage,
  updatePage,
  deletePage,
  publishPage,
  unpublishPage,
};
