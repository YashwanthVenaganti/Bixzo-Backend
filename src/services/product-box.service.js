const {
    sequelize,
    Product,
    ProductImage,
    ProductBox,
    ProductBoxItem,
    ProductBoxCategory,
    ProductCategory,
} = require('../models');

const { Op } = require('sequelize');

const generateSlug = (value) => {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
};

const validateCategory = async (
    categoryId,
    transaction,
    label = 'category',
    { requireRoot = false } = {}
) => {
    if (!categoryId) {
        throw new Error(`Product Box ${label} is required`);
    }

    const category = await ProductBoxCategory.findByPk(categoryId, {
        transaction,
    });

    if (!category) {
        throw new Error(`Selected Product Box ${label} does not exist`);
    }

    if (!category.is_active) {
        throw new Error(`Selected Product Box ${label} is inactive`);
    }

    if (requireRoot && category.parent_id) {
        throw new Error(
            'Product Box category must be a main (top-level) category'
        );
    }

    return category;
};

const matchHierarchyByLabel = async (rootCategoryId, label, transaction) => {
    const clean = label.trim();
    const slugForm = generateSlug(clean);

    const level2Children = await ProductBoxCategory.findAll({
        where: { parent_id: rootCategoryId, is_active: true },
        transaction,
    });

    const normalize = (val) =>
        String(val || '')
            .trim()
            .toLowerCase()
            .replace(/[\s_-]+/g, ' ');

    const targetNorm = normalize(clean);
    const matchedLevel2 = level2Children.find(
        (c) =>
            normalize(c.name) === targetNorm ||
            (slugForm && (c.slug === slugForm || c.slug.endsWith(`-${slugForm}`)))
    );

    if (matchedLevel2) {
        return { subcategoryRecord: matchedLevel2, subSubcategoryRecord: null };
    }

    if (level2Children.length === 0) {
        return { subcategoryRecord: null, subSubcategoryRecord: null };
    }

    const level3Children = await ProductBoxCategory.findAll({
        where: {
            parent_id: { [Op.in]: level2Children.map((c) => c.id) },
            is_active: true,
        },
        transaction,
    });

    const matchedLevel3 = level3Children.find(
        (c) =>
            normalize(c.name) === targetNorm ||
            (slugForm && c.slug.endsWith(`-${slugForm}`))
    );

    if (matchedLevel3) {
        const parentLevel2 = level2Children.find((c) => c.id === matchedLevel3.parent_id) || null;
        return { subcategoryRecord: parentLevel2, subSubcategoryRecord: matchedLevel3 };
    }

    return { subcategoryRecord: null, subSubcategoryRecord: null };
};

const resolveCategoryHierarchy = async (
    { category_id, subcategory_id, sub_subcategory_id, subcategory, sub_subcategory },
    transaction
) => {
    const categoryRecord = await validateCategory(
        category_id,
        transaction,
        'category',
        { requireRoot: true }
    );

    let resolvedSubcategoryId =
        typeof subcategory_id === 'string' && subcategory_id.trim()
            ? subcategory_id.trim()
            : null;
    let resolvedSubSubcategoryId =
        typeof sub_subcategory_id === 'string' && sub_subcategory_id.trim()
            ? sub_subcategory_id.trim()
            : null;
    let subcategoryRecord = null;
    let subSubcategoryRecord = null;

    let trimmedSubLabel =
        typeof subcategory === 'string' && subcategory.trim()
            ? subcategory.trim()
            : null;
    const trimmedSubSubLabel =
        typeof sub_subcategory === 'string' && sub_subcategory.trim()
            ? sub_subcategory.trim()
            : null;

    if (resolvedSubSubcategoryId) {
        const candidateSubSub = await ProductBoxCategory.findByPk(
            resolvedSubSubcategoryId,
            { transaction }
        );

        if (!candidateSubSub) {
            if (!trimmedSubSubLabel && !trimmedSubLabel) {
                throw new Error(
                    'Selected Product Box sub-subcategory does not exist'
                );
            }
            resolvedSubSubcategoryId = null;
        } else {
            if (!candidateSubSub.is_active) {
                throw new Error(
                    'Selected Product Box sub-subcategory is inactive'
                );
            }
            if (!candidateSubSub.parent_id) {
                throw new Error(
                    'Selected sub-subcategory must belong to a subcategory'
                );
            }
            if (!resolvedSubcategoryId) {
                resolvedSubcategoryId = candidateSubSub.parent_id;
            } else if (candidateSubSub.parent_id !== resolvedSubcategoryId) {
                throw new Error(
                    'Selected sub-subcategory does not belong to the selected subcategory'
                );
            }
            subSubcategoryRecord = candidateSubSub;
        }
    }

    if (resolvedSubcategoryId) {
        const candidateSub = await ProductBoxCategory.findByPk(
            resolvedSubcategoryId,
            { transaction }
        );

        if (candidateSub) {
            if (!candidateSub.is_active) {
                throw new Error('Selected Product Box subcategory is inactive');
            }
            if (candidateSub.parent_id !== categoryRecord.id) {
                throw new Error(
                    'Selected subcategory does not belong to the selected category'
                );
            }
            subcategoryRecord = candidateSub;
        } else if (trimmedSubLabel || trimmedSubSubLabel) {

            resolvedSubcategoryId = null;
        } else {
            const productCategory = await ProductCategory.findByPk(
                resolvedSubcategoryId,
                { transaction }
            );
            if (!productCategory) {
                throw new Error(
                    'Selected Product Box subcategory does not exist'
                );
            }
            trimmedSubLabel = productCategory.name;
            resolvedSubcategoryId = null;
        }
    }

    if (!resolvedSubcategoryId && !resolvedSubSubcategoryId && trimmedSubLabel) {
        const matched = await matchHierarchyByLabel(
            categoryRecord.id,
            trimmedSubLabel,
            transaction
        );
        if (matched.subcategoryRecord) {
            subcategoryRecord = matched.subcategoryRecord;
            resolvedSubcategoryId = matched.subcategoryRecord.id;
        }
        if (matched.subSubcategoryRecord) {
            subSubcategoryRecord = matched.subSubcategoryRecord;
            resolvedSubSubcategoryId = matched.subSubcategoryRecord.id;
        }
    }

    const resolvedSubcategory =
        trimmedSubLabel ||
        subcategoryRecord?.name ||
        null;
    const resolvedSubSubcategory =
        trimmedSubSubLabel ||
        subSubcategoryRecord?.name ||
        null;

    if (!resolvedSubcategory && !resolvedSubSubcategory) {
        throw new Error('Product Box subcategory or sub-subcategory is required');
    }

    return {
        category_id: categoryRecord.id,
        subcategory_id: resolvedSubcategoryId,
        sub_subcategory_id: resolvedSubSubcategoryId,
        subcategory: resolvedSubcategory,
        sub_subcategory: resolvedSubSubcategory,
    };
};

const validateItems = async (items, transaction) => {
    if (!Array.isArray(items) || items.length === 0) {
        throw new Error('At least one product is required');
    }

    const productIds = items.map((item) => item.product_id);

    if (new Set(productIds).size !== productIds.length) {
        throw new Error('Duplicate products are not allowed in a box');
    }

    const products = await Product.findAll({
        where: {
            id: {
                [Op.in]: productIds,
            },
        },
        transaction,
    });

    if (products.length !== productIds.length) {
        throw new Error('One or more selected products do not exist');
    }

    for (const item of items) {
        if (
            !Number.isInteger(Number(item.quantity)) ||
            Number(item.quantity) < 1
        ) {
            throw new Error('Product quantity must be at least 1');
        }
    }

    return products;
};

const getBoxIncludes = () => [
    {
        model: ProductBoxCategory,
        as: 'category',
        attributes: ['id', 'name', 'slug'],
    },
    {
        model: ProductBoxCategory,
        as: 'subcategory_details',
        attributes: ['id', 'parent_id', 'name', 'slug'],
    },
    {
        model: ProductBoxCategory,
        as: 'sub_subcategory',
        attributes: ['id', 'parent_id', 'name', 'slug'],
    },
    {
        model: ProductBoxItem,
        as: 'items',
        include: [
            {
                model: Product,
                as: 'product',
                include: [
                    {
                        model: ProductImage,
                        as: 'images',
                        required: false,
                        separate: true,
                        order: [
                            ['is_primary', 'DESC'],
                            ['display_order', 'ASC'],
                            ['created_at', 'ASC'],
                        ],
                    },
                ],
            },
        ],
    },
];

const getBoxListIncludes = (includeOptions = {}) => [
    {
        model: ProductBoxCategory,
        as: 'category',
        attributes: ['id', 'name', 'slug'],
        ...(includeOptions.category || {}),
    },
    {
        model: ProductBoxCategory,
        as: 'subcategory_details',
        attributes: ['id', 'parent_id', 'name', 'slug'],
        ...(includeOptions.subcategory || {}),
    },
    {
        model: ProductBoxCategory,
        as: 'sub_subcategory',
        attributes: ['id', 'parent_id', 'name', 'slug'],
        ...(includeOptions.subSubcategory || {}),
    },
    {
        model: ProductBoxItem,
        as: 'items',
        separate: true,
        order: [['sort_order', 'ASC']],
        include: [
            {
                model: Product,
                as: 'product',
                include: [
                    {
                        model: ProductImage,
                        as: 'images',
                        required: false,
                        separate: true,
                        order: [
                            ['is_primary', 'DESC'],
                            ['display_order', 'ASC'],
                            ['created_at', 'ASC'],
                        ],
                    },
                ],
            },
        ],
    },
];

const buildHierarchyTermConditions = (
    fieldPrefix,
    rawTerm,
    legacyTextField = null,
    allowSuffixSlug = false
) => {
    const term = rawTerm.trim();
    const spacedTerm = term.replace(/-/g, ' ');
    const conditions = [
        { [`$${fieldPrefix}.slug$`]: { [Op.iLike]: term } },
        { [`$${fieldPrefix}.name$`]: { [Op.iLike]: term } },
        { [`$${fieldPrefix}.name$`]: { [Op.iLike]: spacedTerm } },
    ];

    if (allowSuffixSlug) {
        conditions.push({ [`$${fieldPrefix}.slug$`]: { [Op.iLike]: `%-${term}` } });
    }

    if (legacyTextField) {
        conditions.push({ [legacyTextField]: { [Op.iLike]: term } });
        conditions.push({ [legacyTextField]: { [Op.iLike]: spacedTerm } });
    }

    return conditions;
};

const buildProductBoxListQuery = (query = {}, options = {}) => {
    const {
        fixedStatus = null,
        searchSlug = false,
        requireActiveCategory = false,
    } = options;

    const where = {};
    const andConditions = [];

    if (fixedStatus) {
        where.status = fixedStatus;
    } else if (query.status) {
        where.status = query.status;
    }

    if (query.search) {
        const searchConditions = [
            {
                name: {
                    [Op.iLike]: `%${query.search}%`,
                },
            },
            {
                sku: {
                    [Op.iLike]: `%${query.search}%`,
                },
            },
            {
                subcategory: {
                    [Op.iLike]: `%${query.search}%`,
                },
            },
            {
                sub_subcategory_label: {
                    [Op.iLike]: `%${query.search}%`,
                },
            },
        ];

        if (searchSlug) {
            searchConditions.push({
                slug: {
                    [Op.iLike]: `%${query.search}%`,
                },
            });
        } else {
            searchConditions.push({
                short_description: {
                    [Op.iLike]: `%${query.search}%`,
                },
            });
        }

        andConditions.push({ [Op.or]: searchConditions });
    }

    if (query.category_id) {
        where.category_id = query.category_id;
    }

    if (query.subcategory_id) {
        where.subcategory_id = query.subcategory_id;
    }

    if (query.sub_subcategory_id) {
        where.sub_subcategory_id = query.sub_subcategory_id;
    }

    const subcategoryTerm = query.subcategory ? query.subcategory.trim() : '';
    if (subcategoryTerm) {
        andConditions.push({
            [Op.or]: buildHierarchyTermConditions(
                'subcategory_details',
                subcategoryTerm,
                'subcategory',
                false
            ),
        });
    }

    const subSubcategoryTerm = query.sub_subcategory
        ? query.sub_subcategory.trim()
        : '';
    if (subSubcategoryTerm) {
        andConditions.push({
            [Op.or]: buildHierarchyTermConditions(
                'sub_subcategory',
                subSubcategoryTerm,
                'sub_subcategory_label',
                true
            ),
        });
    }

    if (query.city) {
        where.city = {
            [Op.iLike]: query.city.trim(),
        };
    }

    if (query.featured === 'true') {
        where.is_featured = true;
    } else if (query.featured === 'false') {
        where.is_featured = false;
    }

    if (andConditions.length > 0) {
        where[Op.and] = andConditions;
    }

    const includeOptions = {};
    const categoryTerm = query.category ? query.category.trim() : '';

    if (categoryTerm) {
        const spacedCategoryTerm = categoryTerm.replace(/-/g, ' ');
        const categoryWhere = {
            [Op.or]: [
                {
                    slug: {
                        [Op.iLike]: categoryTerm,
                    },
                },
                {
                    name: {
                        [Op.iLike]: categoryTerm,
                    },
                },
                {
                    name: {
                        [Op.iLike]: spacedCategoryTerm,
                    },
                },
            ],
        };

        if (requireActiveCategory) {
            categoryWhere.is_active = true;
        }

        includeOptions.category = {
            where: categoryWhere,
            required: true,
        };
    }

    return {
        where,
        include: getBoxListIncludes(includeOptions),
    };
};

const createProductBox = async (data, userId) => {
    return sequelize.transaction(async (transaction) => {
        const slug = generateSlug(data.slug || data.name);

        const hierarchy = await resolveCategoryHierarchy(
            {
                category_id: data.category_id,
                subcategory_id: data.subcategory_id,
                sub_subcategory_id: data.sub_subcategory_id,
                subcategory: data.subcategory,
                sub_subcategory: data.sub_subcategory,
            },
            transaction
        );

        const existing = await ProductBox.findOne({
            where: {
                [Op.or]: [
                    { slug },
                    { sku: data.sku },
                ],
            },
            transaction,
        });

        if (existing) {
            throw new Error('Product box slug or SKU already exists');
        }

        await validateItems(data.items, transaction);

        const box = await ProductBox.create(
            {
                name: data.name,
                slug,
                sku: data.sku,
                short_description: data.short_description,
                description: data.description,

                image_url: data.image_url || null,
                cloudinary_public_id:
                    data.cloudinary_public_id || null,
                images: data.images || [],

                category_id: hierarchy.category_id,
                subcategory_id: hierarchy.subcategory_id,
                sub_subcategory_id: hierarchy.sub_subcategory_id,
                subcategory: hierarchy.subcategory,
                sub_subcategory_label: hierarchy.sub_subcategory,

                city: data.city,

                price: data.price,
                compare_at_price: data.compare_at_price,

                status: data.status || 'DRAFT',
                is_featured: data.is_featured ?? false,
                sort_order: data.sort_order ?? 0,

                meta_title: data.meta_title,
                meta_description: data.meta_description,

                created_by: userId,
                updated_by: userId,
            },
            { transaction }
        );

        await ProductBoxItem.bulkCreate(
            data.items.map((item, index) => ({
                product_box_id: box.id,
                product_id: item.product_id,
                quantity: Number(item.quantity),
                sort_order: item.sort_order ?? index,
            })),
            { transaction }
        );

        return ProductBox.findByPk(box.id, {
            include: getBoxIncludes(),
            transaction,
        });
    });
};

const getProductBoxes = async (query = {}) => {
    const page = Math.max(Number(query.page) || 1, 1);

    const limit = Math.min(
        Math.max(Number(query.limit) || 10, 1),
        100
    );

    const { where, include } = buildProductBoxListQuery(query, {
        fixedStatus: 'PUBLISHED',
        searchSlug: false,
        requireActiveCategory: true,
    });

    const result = await ProductBox.findAndCountAll({
        where,
        include,
        limit,
        offset: (page - 1) * limit,
        distinct: true,
        subQuery: false,
        order: [
            ['sort_order', 'ASC'],
            ['created_at', 'DESC'],
        ],
    });

    return {
        total: result.count,
        page,
        limit,
        totalPages: Math.ceil(result.count / limit),
        productBoxes: result.rows,
    };
};

const getProductBoxBySlug = async (slug) => {
    const box = await ProductBox.findOne({
        where: {
            slug,
            status: 'PUBLISHED',
        },
        include: getBoxIncludes(),
    });

    if (!box) {
        throw new Error('Product box not found');
    }

    return box;
};

const getPublicProductBoxById = async (id) => {
    const box = await ProductBox.findOne({
        where: {
            id,
            status: 'PUBLISHED',
        },
        include: getBoxIncludes(),
    });

    if (!box) {
        const error = new Error('Product box not found');
        error.statusCode = 404;
        throw error;
    }

    return box;
};

const getAllProductBoxes = async (query = {}) => {
    const page = Math.max(Number(query.page) || 1, 1);

    const limit = Math.min(
        Math.max(Number(query.limit) || 10, 1),
        100
    );

    const { where, include } = buildProductBoxListQuery(query, {
        fixedStatus: null,
        searchSlug: true,
        requireActiveCategory: false,
    });

    const result = await ProductBox.findAndCountAll({
        where,
        include,
        limit,
        offset: (page - 1) * limit,
        distinct: true,
        subQuery: false,
        order: [
            ['created_at', 'DESC'],
        ],
    });

    return {
        total: result.count,
        page,
        limit,
        totalPages: Math.ceil(result.count / limit),
        productBoxes: result.rows,
    };
};

const getProductBoxById = async (id) => {
    const box = await ProductBox.findByPk(id, {
        include: getBoxIncludes(),
    });

    if (!box) {
        throw new Error('Product box not found');
    }

    return box;
};

const updateProductBox = async (id, data, userId) => {
    return sequelize.transaction(async (transaction) => {
        const box = await ProductBox.findByPk(id, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });

        if (!box) {
            throw new Error('Product box not found');
        }

        const updateData = {
            updated_by: userId,
        };

const allowedFields = [
            'name',
            'sku',
            'short_description',
            'description',
            'image_url',
            'cloudinary_public_id',
            'images',
            'city',
            'price',
            'compare_at_price',
            'status',
            'is_featured',
            'sort_order',
            'meta_title',
            'meta_description',
        ];

        allowedFields.forEach((field) => {
            if (data[field] !== undefined) {
                updateData[field] = data[field];
            }
        });

if (data.name || data.slug) {
            updateData.slug = generateSlug(data.slug || data.name);
        }

if (
            data.category_id !== undefined ||
            data.subcategory_id !== undefined ||
            data.sub_subcategory_id !== undefined ||
            data.subcategory !== undefined ||
            data.sub_subcategory !== undefined
        ) {
            const categoryChanged =
                data.category_id !== undefined &&
                data.category_id !== box.category_id;

            const customSubOnly =
                data.subcategory !== undefined &&
                data.subcategory_id === undefined &&
                data.sub_subcategory_id === undefined;

            const customSubSubOnly =
                data.sub_subcategory !== undefined &&
                data.sub_subcategory_id === undefined;

            const hierarchy = await resolveCategoryHierarchy(
                {
                    category_id: data.category_id ?? box.category_id,
                    subcategory_id:
                        data.subcategory_id !== undefined
                            ? data.subcategory_id
                            : categoryChanged || customSubOnly
                                ? null
                                : box.subcategory_id,
                    sub_subcategory_id:
                        data.sub_subcategory_id !== undefined
                            ? data.sub_subcategory_id
                            : categoryChanged ||
                              customSubOnly ||
                              customSubSubOnly ||
                              (data.subcategory_id !== undefined &&
                                  data.subcategory_id !== box.subcategory_id)
                                ? null
                                : box.sub_subcategory_id,
                    subcategory:
                        data.subcategory !== undefined
                            ? data.subcategory
                            : data.subcategory_id !== undefined
                                ? null
                                : box.subcategory,
                    sub_subcategory:
                        data.sub_subcategory !== undefined
                            ? data.sub_subcategory
                            : data.sub_subcategory_id !== undefined
                                ? null
                                : box.sub_subcategory_label,
                },
                transaction
            );

            updateData.category_id = hierarchy.category_id;
            updateData.subcategory_id = hierarchy.subcategory_id;
            updateData.sub_subcategory_id = hierarchy.sub_subcategory_id;
            updateData.subcategory = hierarchy.subcategory;
            updateData.sub_subcategory_label = hierarchy.sub_subcategory;
        }

if (updateData.slug && updateData.slug !== box.slug) {
            const duplicateSlug = await ProductBox.findOne({
                where: {
                    slug: updateData.slug,
                    id: {
                        [Op.ne]: id,
                    },
                },
                transaction,
            });

            if (duplicateSlug) {
                throw new Error('Product box slug already exists');
            }
        }

if (data.sku && data.sku !== box.sku) {
            const duplicateSku = await ProductBox.findOne({
                where: {
                    sku: data.sku,
                    id: {
                        [Op.ne]: id,
                    },
                },
                transaction,
            });

            if (duplicateSku) {
                throw new Error('Product box SKU already exists');
            }
        }

if (data.items !== undefined) {
            await validateItems(data.items, transaction);

            await ProductBoxItem.destroy({
                where: {
                    product_box_id: id,
                },
                transaction,
            });

            await ProductBoxItem.bulkCreate(
                data.items.map((item, index) => ({
                    product_box_id: id,
                    product_id: item.product_id,
                    quantity: Number(item.quantity),
                    sort_order: item.sort_order ?? index,
                })),
                { transaction }
            );
        }

        await box.update(updateData, { transaction });

        return ProductBox.findByPk(id, {
            include: getBoxIncludes(),
            transaction,
        });
    });
};

const updateProductBoxStatus = async (id, status, userId) => {
    return sequelize.transaction(async (transaction) => {
        const box = await ProductBox.findByPk(id, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });

        if (!box) {
            throw new Error('Product box not found');
        }

        if (status === 'PUBLISHED') {
            const itemCount = await ProductBoxItem.count({
                where: {
                    product_box_id: id,
                },
                transaction,
            });

            if (itemCount === 0) {
                throw new Error(
                    'Add at least one product before publishing'
                );
            }

            await validateCategory(box.category_id, transaction, 'category', {
                requireRoot: true,
            });

            if (
                (!box.subcategory || !box.subcategory.trim()) &&
                (!box.sub_subcategory_label || !box.sub_subcategory_label.trim()) &&
                !box.subcategory_id &&
                !box.sub_subcategory_id
            ) {
                throw new Error(
                    'Add a product subcategory before publishing'
                );
            }

            if (!box.city) {
                throw new Error(
                    'Add a delivery city before publishing'
                );
            }
        }

        box.status = status;
        box.updated_by = userId;

        await box.save({ transaction });

        return ProductBox.findByPk(id, {
            include: getBoxIncludes(),
            transaction,
        });
    });
};

const deleteProductBox = async (id) => {
    return sequelize.transaction(async (transaction) => {
        const box = await ProductBox.findByPk(id, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });

        if (!box) {
            throw new Error('Product box not found');
        }

        await ProductBoxItem.destroy({
            where: {
                product_box_id: id,
            },
            transaction,
        });

        await box.destroy({ transaction });

        return {
            message: 'Product box deleted successfully',
        };
    });
};

module.exports = {
    createProductBox,
    getProductBoxes,
    getProductBoxBySlug,
    getPublicProductBoxById,
    getAllProductBoxes,
    getProductBoxById,
    updateProductBox,
    updateProductBoxStatus,
    deleteProductBox,
};
