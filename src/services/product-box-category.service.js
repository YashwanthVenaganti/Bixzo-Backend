const { Op } = require('sequelize');
const slugify = require('slugify');

const {
    ProductBoxCategory,
    ProductBox,
} = require('../models');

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

        const existing = await ProductBoxCategory.findOne({ where });

        if (!existing) {
            return slug;
        }

        slug = `${baseSlug}-${count}`;
        count += 1;
    }
};

const getSubtreeHeight = async (categoryId) => {
    const children = await ProductBoxCategory.findAll({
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
        throw new Error('A category cannot be its own parent');
    }

    const parent = await ProductBoxCategory.findByPk(parentId);

    if (!parent) {
        throw new Error('Parent category not found');
    }

let depth = 1;
    let cursor = parent;

    while (cursor.parent_id) {
        if (excludeId && cursor.parent_id === excludeId) {
            throw new Error(
                'A category cannot be moved under its own descendant'
            );
        }

        depth += 1;

        if (depth >= MAX_CATEGORY_DEPTH) {
            throw new Error(
                'Maximum three category levels are allowed (Category -> Subcategory -> Sub-subcategory)'
            );
        }

        cursor = await ProductBoxCategory.findByPk(cursor.parent_id);

        if (!cursor) {
            break;
        }
    }

    if (excludeId) {
        const subtreeHeight = await getSubtreeHeight(excludeId);
        if (depth + subtreeHeight > MAX_CATEGORY_DEPTH) {
            throw new Error(
                'Moving this category here would exceed the maximum 3 category levels'
            );
        }
    }

    return { parent, parentDepth: depth };
};

const buildNestedChildrenInclude = (onlyActive = false) => {
    const activeWhere = onlyActive ? { is_active: true } : undefined;

    return {
        model: ProductBoxCategory,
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
                model: ProductBoxCategory,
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

    const slug = await generateUniqueSlug(
        data.name,
        null,
        parent ? parent.slug : null,
        data.slug || null
    );

    return ProductBoxCategory.create({
        ...data,
        slug,
        created_by: userId,
        updated_by: userId,
    });
};

const getAllCategories = async (query = {}, options = {}) => {
    const { onlyActive = false } = options;
    const where = {};

    if (query.search) {
        where.name = {
            [Op.iLike]: `%${query.search}%`,
        };
    }

    if (query.parent_id !== undefined) {
        where.parent_id =
            query.parent_id === 'null' || query.parent_id === ''
                ? null
                : query.parent_id;
    }

    if (onlyActive) {
        where.is_active = true;
    } else if (query.is_active !== undefined) {
        where.is_active = query.is_active;
    }

    return ProductBoxCategory.findAll({
        where,
        include: [
            {
                model: ProductBoxCategory,
                as: 'parent',
                attributes: ['id', 'parent_id', 'name', 'slug'],
                include: [
                    {
                        model: ProductBoxCategory,
                        as: 'parent',
                        attributes: ['id', 'name', 'slug'],
                    },
                ],
            },
            buildNestedChildrenInclude(onlyActive),
        ],
        order: [
            ['display_order', 'ASC'],
            ['name', 'ASC'],
        ],
    });
};

const getPublicCategories = async (query = {}) =>
    getAllCategories(query, { onlyActive: true });

const getCategoryById = async (id) => {
    const category = await ProductBoxCategory.findByPk(id, {
        include: [
            {
                model: ProductBoxCategory,
                as: 'parent',
                attributes: ['id', 'parent_id', 'name', 'slug'],
                include: [
                    {
                        model: ProductBoxCategory,
                        as: 'parent',
                        attributes: ['id', 'name', 'slug'],
                    },
                ],
            },
            buildNestedChildrenInclude(false),
        ],
    });

    if (!category) {
        throw new Error('Product box category not found');
    }

    return category;
};

const updateCategory = async (id, data, userId) => {
    const category = await ProductBoxCategory.findByPk(id);

    if (!category) {
        throw new Error('Product box category not found');
    }

    let parentForSlug = null;

    if (data.parent_id !== undefined) {
        const { parent } = await validateParentCategory(data.parent_id, id);
        parentForSlug = parent;
    } else if (category.parent_id) {
        parentForSlug = await ProductBoxCategory.findByPk(category.parent_id);
    }

    if (data.slug) {
        data.slug = await generateUniqueSlug(
            data.name || category.name,
            id,
            null,
            data.slug
        );
    } else if (data.name && data.name !== category.name) {
        data.slug = await generateUniqueSlug(
            data.name,
            id,
            parentForSlug ? parentForSlug.slug : null
        );
    }

    await category.update({
        ...data,
        updated_by: userId,
    });

    return getCategoryById(id);
};

const deleteCategory = async (id) => {
    const category = await ProductBoxCategory.findByPk(id);

    if (!category) {
        throw new Error('Product box category not found');
    }

    const childrenCount = await ProductBoxCategory.count({
        where: { parent_id: id },
    });

    if (childrenCount > 0) {
        throw new Error(
            'Cannot delete this category because it has subcategories'
        );
    }

    const productBoxesCount = await ProductBox.count({
        where: {
            [Op.or]: [
                { category_id: id },
                { subcategory_id: id },
                { sub_subcategory_id: id },
            ],
        },
    });

    if (productBoxesCount > 0) {
        throw new Error(
            'Cannot delete this category because Product Boxes are assigned to it'
        );
    }

    await category.destroy();

    return {
        message: 'Product box category deleted successfully',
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
