const { Op } = require('sequelize');
const slugify = require('slugify');
const { ProductCategory, Product } = require('../models');

const MAX_CATEGORY_DEPTH = 3;

const createSlug = (value) =>
  slugify(value, {
    lower: true,
    strict: true,
    trim: true,
  });

const generateUniqueSlug = async (
  name,
  excludeId = null,
  parentSlug = null,
  customSlug = null
) => {
  const rawBase = customSlug
    ? createSlug(customSlug)
    : parentSlug
      ? `${parentSlug}-${createSlug(name)}`
      : createSlug(name);

  const baseSlug = rawBase || createSlug(name) || 'category';
  let slug = baseSlug;
  let count = 1;

  while (true) {
    const where = { slug };

    if (excludeId) {
      where.id = { [Op.ne]: excludeId };
    }

    const existing = await ProductCategory.findOne({ where });

    if (!existing) {
      return slug;
    }

    slug = `${baseSlug}-${count}`;
    count += 1;
  }
};

const getSubtreeHeight = async (categoryId) => {
  const children = await ProductCategory.findAll({
    where: { parent_id: categoryId },
    attributes: ['id'],
  });

  if (children.length === 0) {
    return 1;
  }

  let maxChildHeight = 0;

  for (const child of children) {
    const childHeight = await getSubtreeHeight(child.id);
    if (childHeight > maxChildHeight) {
      maxChildHeight = childHeight;
    }
  }

  return 1 + maxChildHeight;
};

const validateParentCategory = async (parentId, excludeId = null) => {
  if (!parentId) return { parent: null, parentDepth: 0 };

  if (excludeId && parentId === excludeId) {
    const error = new Error('A category cannot be its own parent');
    error.statusCode = 400;
    throw error;
  }

  const parentCategory = await ProductCategory.findByPk(parentId);

  if (!parentCategory) {
    const error = new Error('Parent category not found');
    error.statusCode = 404;
    throw error;
  }

  let depth = 1;
  let currentParent = parentCategory;

  while (currentParent.parent_id) {
    if (excludeId && currentParent.parent_id === excludeId) {
      const error = new Error(
        'A category cannot be moved under its own subcategory'
      );
      error.statusCode = 400;
      throw error;
    }

    depth += 1;

    if (depth >= MAX_CATEGORY_DEPTH) {
      const error = new Error(
        'Maximum three category levels are allowed (Category -> Subcategory -> Sub-subcategory)'
      );
      error.statusCode = 400;
      throw error;
    }

    currentParent = await ProductCategory.findByPk(currentParent.parent_id);

    if (!currentParent) break;
  }

  if (excludeId) {
    const subtreeHeight = await getSubtreeHeight(excludeId);
    if (depth + subtreeHeight > MAX_CATEGORY_DEPTH) {
      const error = new Error(
        'Moving this category here would exceed the maximum 3 category levels'
      );
      error.statusCode = 400;
      throw error;
    }
  }

  return { parent: parentCategory, parentDepth: depth };
};

const buildNestedChildrenInclude = (onlyActive = false) => {
  const activeWhere = onlyActive ? { is_active: true } : undefined;

  return {
    model: ProductCategory,
    as: 'children',
    attributes: [
      'id',
      'parent_id',
      'name',
      'slug',
      'description',
      'display_order',
      'is_active',
    ],
    where: activeWhere,
    required: false,
    separate: true,
    order: [
      ['display_order', 'ASC'],
      ['name', 'ASC'],
    ],
    include: [
      {
        model: ProductCategory,
        as: 'children',
        attributes: [
          'id',
          'parent_id',
          'name',
          'slug',
          'description',
          'display_order',
          'is_active',
        ],
        where: activeWhere,
        required: false,
        separate: true,
        order: [
          ['display_order', 'ASC'],
          ['name', 'ASC'],
        ],
      },
    ],
  };
};

const createCategory = async (data, userId) => {
  const { parent } = await validateParentCategory(data.parent_id);

  const slug = data.slug
    ? createSlug(data.slug)
    : await generateUniqueSlug(
        data.name,
        null,
        parent ? parent.slug : null
      );

  const existingCategory = await ProductCategory.findOne({
    where: {
      [Op.or]: [
        ...(data.parent_id ? [] : [{ name: data.name }]),
        { slug },
      ],
    },
  });

  if (existingCategory) {
    const error = new Error('Category name or slug already exists');
    error.statusCode = 409;
    throw error;
  }

  return ProductCategory.create({
    ...data,
    slug,
    created_by: userId,
    updated_by: userId,
  });
};

const getAllCategories = async (query = {}, options = {}) => {
  const { onlyActive = false } = options;
  const {
    search,
    parent_id,
    is_active,
    page = 1,
    limit = 10,
  } = query;

  const pageNumber = Math.max(Number(page) || 1, 1);
  const limitNumber = Math.min(
    Math.max(Number(limit) || 10, 1),
    100
  );

  const offset = (pageNumber - 1) * limitNumber;

  const where = {};

  if (search) {
    where[Op.or] = [
      { name: { [Op.iLike]: `%${search}%` } },
      { slug: { [Op.iLike]: `%${search}%` } },
    ];
  }

  if (parent_id === 'null' || parent_id === '') {
    where.parent_id = null;
  } else if (parent_id) {
    where.parent_id = parent_id;
  }

  if (onlyActive) {
    where.is_active = true;
  } else if (is_active !== undefined) {
    where.is_active = is_active === 'true' || is_active === true;
  }

  const { count, rows } = await ProductCategory.findAndCountAll({
    where,
    include: [
      {
        model: ProductCategory,
        as: 'parent',
        attributes: ['id', 'parent_id', 'name', 'slug'],
        include: [
          {
            model: ProductCategory,
            as: 'parent',
            attributes: ['id', 'name', 'slug'],
          },
        ],
      },
      buildNestedChildrenInclude(onlyActive),
    ],
    order: [
      ['display_order', 'ASC'],
      ['created_at', 'DESC'],
    ],
    limit: limitNumber,
    offset,
    distinct: true,
  });

  return {
    categories: rows,
    pagination: {
      total: count,
      page: pageNumber,
      limit: limitNumber,
      totalPages: Math.ceil(count / limitNumber),
    },
  };
};

const getPublicCategories = async (query = {}) =>
  getAllCategories(query, { onlyActive: true });

const getCategoryById = async (categoryId) => {
  const category = await ProductCategory.findByPk(categoryId, {
    include: [
      {
        model: ProductCategory,
        as: 'parent',
        attributes: ['id', 'parent_id', 'name', 'slug'],
        include: [
          {
            model: ProductCategory,
            as: 'parent',
            attributes: ['id', 'name', 'slug'],
          },
        ],
      },
      buildNestedChildrenInclude(false),
      {
        model: Product,
        as: 'products',
      },
    ],
  });

  if (!category) {
    const error = new Error('Category not found');
    error.statusCode = 404;
    throw error;
  }

  return category;
};

const updateCategory = async (categoryId, data, userId) => {
  const category = await ProductCategory.findByPk(categoryId);

  if (!category) {
    const error = new Error('Category not found');
    error.statusCode = 404;
    throw error;
  }

  let parentForSlug = null;

  if (data.parent_id !== undefined) {
    const { parent } = await validateParentCategory(data.parent_id, categoryId);
    parentForSlug = parent;
  } else if (category.parent_id) {
    parentForSlug = await ProductCategory.findByPk(category.parent_id);
  }

  if (data.slug || data.name) {
    const duplicateCategory = await ProductCategory.findOne({
      where: {
        id: { [Op.ne]: categoryId },
        [Op.or]: [
          ...(data.name && !category.parent_id && data.parent_id === undefined
            ? [{ name: data.name }]
            : []),
          ...(data.slug ? [{ slug: data.slug }] : []),
        ],
      },
    });

    if (duplicateCategory) {
      const error = new Error('Category name or slug already exists');
      error.statusCode = 409;
      throw error;
    }

    if (!data.slug && data.name && data.name !== category.name) {
      data.slug = await generateUniqueSlug(
        data.name,
        categoryId,
        parentForSlug ? parentForSlug.slug : null
      );
    }
  }

  await category.update({
    ...data,
    updated_by: userId,
  });

  return getCategoryById(categoryId);
};

const deleteCategory = async (categoryId) => {
  const category = await ProductCategory.findByPk(categoryId);

  if (!category) {
    const error = new Error('Category not found');
    error.statusCode = 404;
    throw error;
  }

  const [childCount, productCount] = await Promise.all([
    ProductCategory.count({
      where: { parent_id: categoryId },
    }),
    Product.count({
      where: { category_id: categoryId },
    }),
  ]);

  if (childCount > 0 || productCount > 0) {
    const error = new Error(
      'Cannot delete category because it contains subcategories or products'
    );
    error.statusCode = 409;
    throw error;
  }

  await category.destroy();

  return {
    message: 'Category deleted successfully',
  };
};

module.exports = {
  createCategory,
  getAllCategories,
  getPublicCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
};
