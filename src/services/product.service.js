'use strict';

const { Op } = require('sequelize');
const {
    sequelize,
    Product,
    ProductImage,
    ProductCategory,
} = require('../models');

const mediaService = require('./media.service');

const generateSlug = (value) =>
    value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

const getProductIncludes = () => [
    {
        model: ProductCategory,
        as: 'category',
        attributes: ['id', 'parent_id', 'name', 'slug'],
    },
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
];

const getProductListIncludes = () => [
    {
        model: ProductCategory,
        as: 'category',
        attributes: ['id', 'parent_id', 'name', 'slug'],
    },
    {
        model: ProductImage,
        as: 'images',
        separate: true,
        order: [
            ['is_primary', 'DESC'],
            ['display_order', 'ASC'],
            ['created_at', 'ASC'],
        ],
    },
];

const getProductById = async (id, options = {}) => {
    const product = await Product.findByPk(id, {
        ...options,
        include: getProductIncludes(),
    });

    if (!product) {
        const error = new Error('Product not found');
        error.statusCode = 404;
        throw error;
    }

    return product;
};

const getPublicProductById = async (id) => {
    const product = await Product.findOne({
        where: {
            id,
            status: 'ACTIVE',
        },
        include: getProductIncludes(),
    });

    if (!product) {
        const error = new Error('Product not found');
        error.statusCode = 404;
        throw error;
    }

    return product;
};

const getPublicProducts = async (query = {}) =>
    getAllProducts({ ...query, status: 'ACTIVE' });

const checkUniqueProduct = async ({ slug, sku, excludeId, transaction }) => {
    const conditions = [];

    if (slug) conditions.push({ slug });
    if (sku) conditions.push({ sku });

    if (!conditions.length) return;

    const where = {
        [Op.or]: conditions,
    };

    if (excludeId) {
        where.id = { [Op.ne]: excludeId };
    }

    const existing = await Product.findOne({
        where,
        transaction,
    });

    if (existing) {
        const error = new Error(
            'A product with this slug or SKU already exists'
        );
        error.statusCode = 409;
        throw error;
    }
};

const uploadProductImages = async (files = [], userId) => {
    const uploadedImages = [];

    for (const file of files) {
        const media = await mediaService.uploadMedia(
            file,
            {
                title: file.originalname,
                folder: 'bixzo/products',
            },
            userId
        );

        uploadedImages.push({
            image_url: media.public_url,
            public_id: media.cloudinary_public_id,
            alt_text: file.originalname,
            image_type: 'GALLERY',
            is_primary: uploadedImages.length === 0,
            display_order: uploadedImages.length,
            is_active: true,
        });
    }

    return uploadedImages;
};

const createProduct = async (data, files = [], userId) => {
    const slug = generateSlug(data.slug || data.name);

    if (!slug) {
        const error = new Error('A valid product name or slug is required');
        error.statusCode = 400;
        throw error;
    }

    const category = await ProductCategory.findByPk(data.category_id);

    if (!category) {
        const error = new Error('Product category not found');
        error.statusCode = 404;
        throw error;
    }

    await checkUniqueProduct({
        slug,
        sku: data.sku,
    });

const images = await uploadProductImages(files, userId);

    return sequelize.transaction(async (transaction) => {
        const product = await Product.create(
            {
                category_id: data.category_id,
                name: data.name,
                slug,
                sku: data.sku,
                short_description: data.short_description || null,
                description: data.description || null,
                base_price: data.base_price,
                sale_price: data.sale_price || null,
                tax_percentage: data.tax_percentage ?? 0,
                product_type: data.product_type || 'READY_MADE',
                status: data.status || 'DRAFT',
                is_featured: data.is_featured ?? false,
                is_bestseller: data.is_bestseller ?? false,
                is_new_arrival: data.is_new_arrival ?? false,
                weight: data.weight || null,
                weight_unit: data.weight_unit || 'GRAM',
                dimensions: data.dimensions || null,
                minimum_order_quantity: data.minimum_order_quantity || 1,
                maximum_order_quantity: data.maximum_order_quantity || null,
                meta_title: data.meta_title || null,
                meta_description: data.meta_description || null,
                meta_keywords: data.meta_keywords || null,
                published_at:
                    data.status === 'ACTIVE' ? new Date() : null,
                created_by: userId,
                updated_by: userId,
            },
            { transaction }
        );

        if (images.length) {
            await ProductImage.bulkCreate(
                images.map((image) => ({
                    ...image,
                    product_id: product.id,
                })),
                { transaction }
            );
        }

        return getProductById(product.id, { transaction });
    });
};

const getAllProducts = async (query = {}) => {
    const page = Math.max(Number(query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 100);

    const where = {};

    if (query.search) {
        where[Op.or] = [
            { name: { [Op.iLike]: `%${query.search}%` } },
            { sku: { [Op.iLike]: `%${query.search}%` } },
            { slug: { [Op.iLike]: `%${query.search}%` } },
        ];
    }

    if (query.category_id) {
        where.category_id = query.category_id;
    }

    if (query.status) {
        where.status = query.status;
    }

    if (query.product_type) {
        where.product_type = query.product_type;
    }

    if (query.featured === 'true') {
        where.is_featured = true;
    }

    const result = await Product.findAndCountAll({
        where,
        include: getProductListIncludes(),
        limit,
        offset: (page - 1) * limit,
        order: [['created_at', 'DESC']],
    });

    return {
        products: result.rows,
        pagination: {
            total: result.count,
            page,
            limit,
            totalPages: Math.ceil(result.count / limit),
        },
    };
};

const getProductDetails = async (id) => getProductById(id);

const updateProduct = async (id, data, files = [], userId) => {
    const newImages = await uploadProductImages(files, userId);

    return sequelize.transaction(async (transaction) => {
        const product = await Product.findByPk(id, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });

        if (!product) {
            const error = new Error('Product not found');
            error.statusCode = 404;
            throw error;
        }

        const updateData = { ...data };

        if (data.name || data.slug) {
            updateData.slug = generateSlug(data.slug || data.name);
        }

        await checkUniqueProduct({
            slug: updateData.slug,
            sku: updateData.sku,
            excludeId: id,
            transaction,
        });

        delete updateData.images;
        delete updateData.remove_image_ids;

        updateData.updated_by = userId;

        if (data.status === 'ACTIVE' && !product.published_at) {
            updateData.published_at = new Date();
        }

        await product.update(updateData, { transaction });

        if (newImages.length) {
            const existingImageCount = await ProductImage.count({
                where: { product_id: id },
                transaction,
            });

            await ProductImage.bulkCreate(
                newImages.map((image, index) => ({
                    ...image,
                    product_id: id,
                    is_primary: existingImageCount === 0 && index === 0,
                    display_order: existingImageCount + index,
                })),
                { transaction }
            );
        }

        if (Array.isArray(data.remove_image_ids) &&
            data.remove_image_ids.length) {
            await ProductImage.destroy({
                where: {
                    id: { [Op.in]: data.remove_image_ids },
                    product_id: id,
                },
                transaction,
            });
        }

        return getProductById(id, { transaction });
    });
};

const updateProductStatus = async (id, status, userId) => {
    const product = await Product.findByPk(id);

    if (!product) {
        const error = new Error('Product not found');
        error.statusCode = 404;
        throw error;
    }

    await product.update({
        status,
        updated_by: userId,
        ...(status === 'ACTIVE' && !product.published_at
            ? { published_at: new Date() }
            : {}),
    });

    return getProductById(id);
};

const deleteProduct = async (id) => {
    return sequelize.transaction(async (transaction) => {
        const product = await Product.findByPk(id, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });

        if (!product) {
            const error = new Error('Product not found');
            error.statusCode = 404;
            throw error;
        }

await ProductImage.destroy({
            where: { product_id: id },
            transaction,
        });

        await product.destroy({ transaction });

        return { message: 'Product deleted successfully' };
    });
};

module.exports = {
    createProduct,
    getAllProducts,
    getPublicProducts,
    getProductDetails,
    getPublicProductById,
    updateProduct,
    updateProductStatus,
    deleteProduct,
};