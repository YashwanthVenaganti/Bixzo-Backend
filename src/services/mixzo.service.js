const {
  Op,
  fn,
  col,
  literal,
} = require('sequelize');

const cloudinary = require('../config/cloudinary');

const {
  sequelize,
  MixzoCategory,
  MixzoSubcategory,
  MixzoProduct,
  MixzoProductImage,
  MixzoBoxTemplate,
  MixzoBoxTemplateProduct,
  MixzoCustomBox,
  MixzoCustomBoxItem,
} = require('../models');

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const calculateSalePrice = (price, discountType, discountValue) => {
  const originalPrice = Number(price);
  const discount = Number(discountValue || 0);

  if (originalPrice < 0 || discount < 0) {
    throw new Error('Price and discount cannot be negative');
  }

  if (discountType === 'PERCENTAGE' && discount > 100) {
    throw new Error('Percentage discount cannot exceed 100');
  }

  if (discountType === 'FIXED' && discount > originalPrice) {
    throw new Error('Fixed discount cannot exceed product price');
  }

  const salePrice =
    discountType === 'FIXED'
      ? originalPrice - discount
      : originalPrice - (originalPrice * discount) / 100;

  return Number(salePrice.toFixed(2));
};

const uploadImageToCloudinary = (file, folder = 'bixzo/mixzo') =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    stream.end(file.buffer);
  });

const deleteCloudinaryImage = async (publicId) => {
  if (!publicId) return;

  await cloudinary.uploader.destroy(publicId, {
    resource_type: 'image',
  });
};

const createCategory = async (data, file) => {
  let uploaded;

  try {
    if (file) {
      uploaded = await uploadImageToCloudinary(file, 'bixzo/mixzo/categories');
    }

    return await MixzoCategory.create({
      name: data.name,
      slug: slugify(data.slug || data.name),
      description: data.description || null,
      image_url: uploaded?.secure_url || null,
      cloudinary_public_id: uploaded?.public_id || null,
      is_active: data.is_active ?? true,
      sort_order: data.sort_order || 0,
    });
  } catch (error) {
    if (uploaded?.public_id) {
      await deleteCloudinaryImage(uploaded.public_id).catch(() => {});
    }
    throw error;
  }
};

const getCategories = async (includeInactive = false) => {
  return MixzoCategory.findAll({
    where: includeInactive ? {} : { is_active: true },
    include: [
      {
        model: MixzoSubcategory,
        as: 'subcategories',
        where: includeInactive ? undefined : { is_active: true },
        required: false,
      },
    ],
    order: [
      ['sort_order', 'ASC'],
      ['name', 'ASC'],
    ],
  });
};

const getCategoryById = async (id) => {
  const category = await MixzoCategory.findByPk(id, {
    include: [{ model: MixzoSubcategory, as: 'subcategories' }],
  });

  if (!category) throw new Error('Category not found');
  return category;
};

const updateCategory = async (id, data, file) => {
  const category = await MixzoCategory.findByPk(id);
  if (!category) throw new Error('Category not found');

  let uploaded;

  try {
    if (file) {
      uploaded = await uploadImageToCloudinary(file, 'bixzo/mixzo/categories');
    }

    const oldPublicId = category.cloudinary_public_id;

    category.name = data.name ?? category.name;
    category.slug = data.slug
      ? slugify(data.slug)
      : data.name
        ? slugify(data.name)
        : category.slug;
    category.description = data.description ?? category.description;
    category.is_active = data.is_active ?? category.is_active;
    category.sort_order = data.sort_order ?? category.sort_order;

    if (uploaded) {
      category.image_url = uploaded.secure_url;
      category.cloudinary_public_id = uploaded.public_id;
    }

    await category.save();

    if (uploaded && oldPublicId) {
      await deleteCloudinaryImage(oldPublicId).catch((error) =>
        console.error('Old category image cleanup failed:', error.message)
      );
    }

    return category;
  } catch (error) {
    if (uploaded?.public_id) {
      await deleteCloudinaryImage(uploaded.public_id).catch(() => {});
    }
    throw error;
  }
};

const deleteCategory = async (id) => {
  const category = await MixzoCategory.findByPk(id);
  if (!category) throw new Error('Category not found');

  const subcategoryCount = await MixzoSubcategory.count({
    where: { category_id: id },
  });

  if (subcategoryCount) {
    throw new Error('Delete or move its subcategories before deleting this category');
  }

  if (category.cloudinary_public_id) {
    await deleteCloudinaryImage(category.cloudinary_public_id);
  }

  await category.destroy();
  return { message: 'Category deleted successfully' };
};

const createSubcategory = async (data, file) => {
  const category = await MixzoCategory.findByPk(data.category_id);

  if (!category) throw new Error('Category not found');

  let uploaded;

  try {
    if (file) {
      uploaded = await uploadImageToCloudinary(file, 'bixzo/mixzo/subcategories');
    }

    return await MixzoSubcategory.create({
      category_id: data.category_id,
      name: data.name,
      slug: slugify(data.slug || data.name),
      description: data.description || null,
      image_url: uploaded?.secure_url || null,
      cloudinary_public_id: uploaded?.public_id || null,
      is_active: data.is_active ?? true,
      sort_order: data.sort_order || 0,
    });
  } catch (error) {
    if (uploaded?.public_id) {
      await deleteCloudinaryImage(uploaded.public_id).catch(() => {});
    }
    throw error;
  }
};

const getSubcategories = async (categoryId, includeInactive = false) => {
  const where = includeInactive ? {} : { is_active: true };

  if (categoryId) where.category_id = categoryId;

  return MixzoSubcategory.findAll({
    where,
    include: [{ model: MixzoCategory, as: 'category' }],
    order: [
      ['sort_order', 'ASC'],
      ['name', 'ASC'],
    ],
  });
};

const getSubcategoryById = async (id) => {
  const subcategory = await MixzoSubcategory.findByPk(id, {
    include: [{ model: MixzoCategory, as: 'category' }],
  });

  if (!subcategory) throw new Error('Subcategory not found');
  return subcategory;
};

const updateSubcategory = async (id, data, file) => {
  const subcategory = await MixzoSubcategory.findByPk(id);
  if (!subcategory) throw new Error('Subcategory not found');

  if (data.category_id) {
    const category = await MixzoCategory.findByPk(data.category_id);
    if (!category) throw new Error('Category not found');
  }

  let uploaded;

  try {
    if (file) {
      uploaded = await uploadImageToCloudinary(file, 'bixzo/mixzo/subcategories');
    }

    const oldPublicId = subcategory.cloudinary_public_id;

    for (const field of [
      'category_id',
      'name',
      'description',
      'is_active',
      'sort_order',
    ]) {
      if (data[field] !== undefined) subcategory[field] = data[field];
    }

    if (data.slug) subcategory.slug = slugify(data.slug);
    else if (data.name) subcategory.slug = slugify(data.name);

    if (uploaded) {
      subcategory.image_url = uploaded.secure_url;
      subcategory.cloudinary_public_id = uploaded.public_id;
    }

    await subcategory.save();

    if (uploaded && oldPublicId) {
      await deleteCloudinaryImage(oldPublicId).catch(() => {});
    }

    return subcategory;
  } catch (error) {
    if (uploaded?.public_id) {
      await deleteCloudinaryImage(uploaded.public_id).catch(() => {});
    }
    throw error;
  }
};

const deleteSubcategory = async (id) => {
  const subcategory = await MixzoSubcategory.findByPk(id);
  if (!subcategory) throw new Error('Subcategory not found');

  const productCount = await MixzoProduct.count({
    where: { subcategory_id: id },
  });

  if (productCount) {
    throw new Error('Move or delete its products before deleting this subcategory');
  }

  if (subcategory.cloudinary_public_id) {
    await deleteCloudinaryImage(subcategory.cloudinary_public_id);
  }

  await subcategory.destroy();
  return { message: 'Subcategory deleted successfully' };
};

const createProduct = async (data, files = []) => {
  const transaction = await sequelize.transaction();
  const uploadedImages = [];

  try {
    const category = await MixzoCategory.findByPk(data.category_id, {
      transaction,
    });

    if (!category) throw new Error('Category not found');

    let subcategory = null;
    if (data.subcategory_id) {
      subcategory = await MixzoSubcategory.findOne({
        where: {
          id: data.subcategory_id,
          category_id: data.category_id,
        },
        transaction,
      });

      if (!subcategory) {
        throw new Error('Subcategory does not belong to the selected category');
      }
    } else {
      subcategory = await MixzoSubcategory.findOne({
        where: { category_id: data.category_id },
        order: [['sort_order', 'ASC'], ['created_at', 'ASC']],
        transaction,
      });

      if (!subcategory) {
        subcategory = await MixzoSubcategory.create(
          {
            category_id: data.category_id,
            name: `${category.name} General`,
            slug: slugify(`${category.name}-general-${Date.now().toString(36)}`),
            description: `Default subcategory for ${category.name}`,
            is_active: true,
            sort_order: 0,
          },
          { transaction }
        );
      }
    }

    const price = Number(data.price);
    const discountType = data.discount_type || 'PERCENTAGE';
    const discountValue = Number(data.discount_value || 0);

    if (!Number.isFinite(price) || price <= 0) {
      throw new Error('Product price must be greater than zero');
    }

    const salePrice = calculateSalePrice(
      price,
      discountType,
      discountValue
    );

    const slug = slugify(data.slug || data.name);
    const sku = data.sku && String(data.sku).trim()
      ? String(data.sku).trim()
      : `MXP-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    const product = await MixzoProduct.create(
      {
        category_id: data.category_id,
        subcategory_id: subcategory.id,
        name: data.name,
        slug,
        sku,
        short_description: data.short_description || null,
        description: data.description || null,
        price,
        discount_type: discountType,
        discount_value: discountValue,
        sale_price: salePrice,
        stock_quantity: Number(data.stock_quantity || 0),
        city: data.city && String(data.city).trim() ? String(data.city).trim() : null,
        is_featured: data.is_featured === true || data.is_featured === 'true',
        is_active: data.is_active === undefined ? true : (data.is_active === true || data.is_active === 'true'),
        sort_order: Number(data.sort_order || 0),
      },
      { transaction }
    );

    for (let index = 0; index < files.length; index += 1) {
      const image = await uploadImageToCloudinary(
        files[index],
        'bixzo/mixzo/products'
      );

      uploadedImages.push(image);

      await MixzoProductImage.create(
        {
          product_id: product.id,
          image_url: image.secure_url,
          cloudinary_public_id: image.public_id,
          alt_text: files[index].originalname,
          is_primary: index === 0,
          sort_order: index,
        },
        { transaction }
      );
    }

    await transaction.commit();

    return getProductById(product.id);
  } catch (error) {
    await transaction.rollback();

    await Promise.all(
      uploadedImages.map((image) =>
        deleteCloudinaryImage(image.public_id).catch(() => {})
      )
    );

    throw error;
  }
};

const getProducts = async (query = {}) => {
  const {
    page = 1,
    limit = 20,
    search,
    category_id,
    subcategory_id,
    city,
    min_price,
    max_price,
    is_featured,
    in_stock,
    sort = 'latest',
  } = query;

  const pageNumber = Math.max(Number(page) || 1, 1);
  const pageSize = Math.min(Math.max(Number(limit) || 20, 1), 100);

  const where = { is_active: true };

  if (category_id) where.category_id = category_id;
  if (subcategory_id) where.subcategory_id = subcategory_id;
  if (city && String(city).trim()) {
    where.city = { [Op.iLike]: String(city).trim() };
  }
  if (is_featured !== undefined && is_featured !== '') {
    where.is_featured = is_featured === true || is_featured === 'true';
  }
  if (in_stock !== undefined && in_stock !== '') {
    const wantInStock = in_stock === true || in_stock === 'true';
    where.stock_quantity = wantInStock ? { [Op.gt]: 0 } : { [Op.lte]: 0 };
  }

  if (search && String(search).trim()) {
    const term = `%${String(search).trim()}%`;
    where[Op.or] = [
      { name: { [Op.iLike]: term } },
      { sku: { [Op.iLike]: term } },
      { short_description: { [Op.iLike]: term } },
      { city: { [Op.iLike]: term } },
    ];
  }

  if (
    (min_price !== undefined && min_price !== '') ||
    (max_price !== undefined && max_price !== '')
  ) {
    where.sale_price = {};

    if (min_price !== undefined && min_price !== '') {
      where.sale_price[Op.gte] = Number(min_price);
    }

    if (max_price !== undefined && max_price !== '') {
      where.sale_price[Op.lte] = Number(max_price);
    }
  }

  const sortOptions = {
    latest: [['created_at', 'DESC']],
    oldest: [['created_at', 'ASC']],
    price_low_to_high: [['sale_price', 'ASC']],
    price_asc: [['sale_price', 'ASC']],
    price_high_to_low: [['sale_price', 'DESC']],
    price_desc: [['sale_price', 'DESC']],
    name_ascending: [['name', 'ASC']],
    name_asc: [['name', 'ASC']],
    name_descending: [['name', 'DESC']],
    name_desc: [['name', 'DESC']],
    city_ascending: [['city', 'ASC'], ['name', 'ASC']],
    city_asc: [['city', 'ASC'], ['name', 'ASC']],
    city_descending: [['city', 'DESC'], ['name', 'ASC']],
    city_desc: [['city', 'DESC'], ['name', 'ASC']],
    popular: [['sold_count', 'DESC']],
    featured: [
      ['is_featured', 'DESC'],
      ['sort_order', 'ASC'],
      ['created_at', 'DESC'],
    ],
  };

  const order = sortOptions[sort] || sortOptions.latest;

  const result = await MixzoProduct.findAndCountAll({
    where,
    include: [
      { model: MixzoCategory, as: 'category' },
      { model: MixzoSubcategory, as: 'subcategory' },
      {
        model: MixzoProductImage,
        as: 'images',
        separate: true,
        order: [['sort_order', 'ASC'], ['created_at', 'ASC']],
      },
    ],
    limit: pageSize,
    offset: (pageNumber - 1) * pageSize,
    order,
  });

  return {
    total: result.count,
    page: pageNumber,
    limit: pageSize,
    totalPages: Math.ceil(result.count / pageSize),
    products: result.rows,
  };
};

const getProductById = async (id) => {
  const product = await MixzoProduct.findOne({
    where: { id },
    include: [
      { model: MixzoCategory, as: 'category' },
      { model: MixzoSubcategory, as: 'subcategory' },
      { model: MixzoProductImage, as: 'images' },
    ],
  });

  if (!product) throw new Error('Product not found');

  return product;
};

const getProductsByCategory = async (categoryId, query = {}) => {
  return getProducts({ ...query, category_id: categoryId });
};

const getProductsBySubcategory = async (subcategoryId, query = {}) => {
  return getProducts({ ...query, subcategory_id: subcategoryId });
};

const updateProduct = async (id, data, files = []) => {
  const product = await MixzoProduct.findByPk(id, {
    include: [{ model: MixzoProductImage, as: 'images' }],
  });

  if (!product) throw new Error('Product not found');

  if (data.category_id || data.subcategory_id) {
    const categoryId = data.category_id || product.category_id;
    let subcategoryId = data.subcategory_id;

    if (subcategoryId) {
      const subcategory = await MixzoSubcategory.findOne({
        where: {
          id: subcategoryId,
          category_id: categoryId,
        },
      });

      if (!subcategory) {
        throw new Error('Subcategory does not belong to the selected category');
      }
    } else if (data.category_id && data.category_id !== product.category_id) {
      let subcategory = await MixzoSubcategory.findOne({
        where: {
          id: product.subcategory_id,
          category_id: categoryId,
        },
      });

      if (!subcategory) {
        subcategory = await MixzoSubcategory.findOne({
          where: { category_id: categoryId },
          order: [['sort_order', 'ASC']],
        });
      }

      if (subcategory) {
        product.subcategory_id = subcategory.id;
      }
    }
  }

  const price = Number(data.price ?? product.price);
  const discountType = data.discount_type || product.discount_type;
  const discountValue = Number(
    data.discount_value ?? product.discount_value
  );

  const salePrice = calculateSalePrice(
    price,
    discountType,
    discountValue
  );

  const uploadedImages = [];

  try {
    for (const file of files) {
      const image = await uploadImageToCloudinary(
        file,
        'bixzo/mixzo/products'
      );
      uploadedImages.push(image);
    }

    const transaction = await sequelize.transaction();

    try {
      for (const field of [
        'category_id',
        'subcategory_id',
        'name',
        'sku',
        'short_description',
        'description',
        'stock_quantity',
        'sort_order',
      ]) {
        if (data[field] !== undefined) product[field] = data[field];
      }

      if (data.city !== undefined) {
        product.city = data.city && String(data.city).trim() ? String(data.city).trim() : null;
      }

      if (data.is_featured !== undefined) {
        product.is_featured = data.is_featured === true || data.is_featured === 'true';
      }
      if (data.is_active !== undefined) {
        product.is_active = data.is_active === true || data.is_active === 'true';
      }

      if (data.slug) product.slug = slugify(data.slug);
      else if (data.name) product.slug = slugify(data.name);

      product.price = price;
      product.discount_type = discountType;
      product.discount_value = discountValue;
      product.sale_price = salePrice;

      await product.save({ transaction });

      for (let index = 0; index < uploadedImages.length; index += 1) {
        const image = uploadedImages[index];

        await MixzoProductImage.create(
          {
            product_id: product.id,
            image_url: image.secure_url,
            cloudinary_public_id: image.public_id,
            alt_text: files[index].originalname,
            is_primary: false,
            sort_order: (product.images?.length || 0) + index,
          },
          { transaction }
        );
      }

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }

    return getProductById(id);
  } catch (error) {
    await Promise.all(
      uploadedImages.map((image) =>
        deleteCloudinaryImage(image.public_id).catch(() => {})
      )
    );
    throw error;
  }
};

const deleteProductImage = async (productId, imageId) => {
  const image = await MixzoProductImage.findOne({
    where: { id: imageId, product_id: productId },
  });

  if (!image) throw new Error('Product image not found');

  await deleteCloudinaryImage(image.cloudinary_public_id);
  await image.destroy();

  return { message: 'Product image deleted successfully' };
};

const setPrimaryProductImage = async (productId, imageId) => {
  const image = await MixzoProductImage.findOne({
    where: { id: imageId, product_id: productId },
  });

  if (!image) throw new Error('Product image not found');

  const transaction = await sequelize.transaction();

  try {
    await MixzoProductImage.update(
      { is_primary: false },
      { where: { product_id: productId }, transaction }
    );

    image.is_primary = true;
    await image.save({ transaction });

    await transaction.commit();
    return getProductById(productId);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const deleteProduct = async (id) => {
  const product = await MixzoProduct.findByPk(id, {
    include: [{ model: MixzoProductImage, as: 'images' }],
  });

  if (!product) throw new Error('Product not found');

  const templateUsage = await MixzoBoxTemplateProduct.count({
    where: { product_id: id },
  });

  if (templateUsage) {
    throw new Error('Remove this product from box templates before deleting it');
  }

  const boxUsage = await MixzoCustomBoxItem.count({
    where: { product_id: id },
  });

  if (boxUsage) {
    throw new Error('This product is used in customer boxes and cannot be deleted');
  }

  for (const image of product.images || []) {
    await deleteCloudinaryImage(image.cloudinary_public_id);
  }

  await product.destroy();
  return { message: 'Product deleted successfully' };
};

const createBoxTemplate = async (data) => {
  if (Number(data.min_items) > Number(data.max_items)) {
    throw new Error('Minimum items cannot exceed maximum items');
  }

  return MixzoBoxTemplate.create({
    name: data.name,
    slug: slugify(data.slug || data.name),
    description: data.description || null,
    base_price: Number(data.base_price || 0),
    min_items: Number(data.min_items || 1),
    max_items: Number(data.max_items || 10),
    pricing_mode: data.pricing_mode || 'BASE_PLUS_PRODUCTS',
    allow_extra_products: data.allow_extra_products ?? false,
    is_active: data.is_active ?? true,
    sort_order: Number(data.sort_order || 0),
  });
};

const getBoxTemplates = async (includeInactive = false) => {
  return MixzoBoxTemplate.findAll({
    where: includeInactive ? {} : { is_active: true },
    include: [
      {
        model: MixzoBoxTemplateProduct,
        as: 'templateProducts',
        include: [{ model: MixzoProduct, as: 'product' }],
      },
    ],
    order: [
      ['sort_order', 'ASC'],
      ['base_price', 'ASC'],
    ],
  });
};

const getBoxTemplateById = async (id) => {
  const template = await MixzoBoxTemplate.findByPk(id, {
    include: [
      {
        model: MixzoBoxTemplateProduct,
        as: 'templateProducts',
        include: [
          {
            model: MixzoProduct,
            as: 'product',
            include: [{ model: MixzoProductImage, as: 'images' }],
          },
        ],
      },
    ],
  });

  if (!template) throw new Error('Box template not found');
  return template;
};

const updateBoxTemplate = async (id, data) => {
  const template = await MixzoBoxTemplate.findByPk(id);
  if (!template) throw new Error('Box template not found');

  const minItems = Number(data.min_items ?? template.min_items);
  const maxItems = Number(data.max_items ?? template.max_items);

  if (minItems > maxItems) {
    throw new Error('Minimum items cannot exceed maximum items');
  }

  for (const field of [
    'name',
    'description',
    'pricing_mode',
    'allow_extra_products',
    'is_active',
    'sort_order',
  ]) {
    if (data[field] !== undefined) template[field] = data[field];
  }

  if (data.slug) template.slug = slugify(data.slug);
  else if (data.name) template.slug = slugify(data.name);

  if (data.base_price !== undefined) {
    template.base_price = Number(data.base_price);
  }

  template.min_items = minItems;
  template.max_items = maxItems;

  await template.save();
  return template;
};

const deleteBoxTemplate = async (id) => {
  const template = await MixzoBoxTemplate.findByPk(id);
  if (!template) throw new Error('Box template not found');

  const usage = await MixzoCustomBox.count({
    where: { template_id: id },
  });

  if (usage) {
    throw new Error('This template is used by customer boxes and cannot be deleted');
  }

  await template.destroy();
  return { message: 'Box template deleted successfully' };
};

const setTemplateProducts = async (templateId, products) => {
  const template = await MixzoBoxTemplate.findByPk(templateId);
  if (!template) throw new Error('Box template not found');

  if (!Array.isArray(products) || products.length === 0) {
    throw new Error('At least one allowed product is required');
  }

  const transaction = await sequelize.transaction();

  try {
    await MixzoBoxTemplateProduct.destroy({
      where: { template_id: templateId },
      transaction,
    });

    for (const item of products) {
      const product = await MixzoProduct.findOne({
        where: { id: item.product_id, is_active: true },
        transaction,
      });

      if (!product) {
        throw new Error(`Invalid or inactive product: ${item.product_id}`);
      }

      const min = Number(item.min_quantity ?? 0);
      const max = Number(item.max_quantity ?? 10);

      if (min < 0 || max < min) {
        throw new Error('Invalid template product quantity limits');
      }

      await MixzoBoxTemplateProduct.create(
        {
          template_id: templateId,
          product_id: item.product_id,
          min_quantity: min,
          max_quantity: max,
          is_required: item.is_required ?? false,
        },
        { transaction }
      );
    }

    await transaction.commit();
    return getBoxTemplateById(templateId);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const buildCustomBoxOwnerWhere = (userId, guestToken = null) => {
  if (userId && guestToken) {
    return { [Op.or]: [{ user_id: userId }, { guest_token: guestToken, user_id: null }] };
  }
  if (userId) return { user_id: userId };
  if (guestToken) return { guest_token: guestToken, user_id: null };
  return null;
};

const createCustomBox = async (userId, data, guestToken = null) => {
  if (!userId && !guestToken) {
    throw new Error('User or guest token is required');
  }

  const templateId =
    typeof data.template_id === 'string' && data.template_id.trim()
      ? data.template_id.trim()
      : null;

  let template = null;
  if (templateId) {
    template = await MixzoBoxTemplate.findOne({
      where: { id: templateId, is_active: true },
      include: [
        {
          model: MixzoBoxTemplateProduct,
          as: 'templateProducts',
          include: [{ model: MixzoProduct, as: 'product' }],
        },
      ],
    });

    if (!template) throw new Error('Active box template not found');
  }

  const selectedItems = data.items || [];
  const totalItems = selectedItems.reduce(
    (sum, item) => sum + Number(item.quantity),
    0
  );

  if (
    template &&
    (totalItems < template.min_items || totalItems > template.max_items)
  ) {
    throw new Error(
      `This box requires between ${template.min_items} and ${template.max_items} items`
    );
  }

  const templateProducts = template?.templateProducts || [];
  const allowedProducts = new Map(
    templateProducts.map((item) => [item.product_id, item])
  );

  const selectedProductIds = new Set(
    selectedItems.map((item) => item.product_id)
  );

  let productsTotal = 0;
  const calculatedItems = [];

  for (const rule of templateProducts) {
    if (rule.is_required && !selectedProductIds.has(rule.product_id)) {
      throw new Error(`Required product missing: ${rule.product.name}`);
    }
  }

  for (const item of selectedItems) {
    const quantity = Number(item.quantity);
    const rule = allowedProducts.get(item.product_id);

    if (template && !rule && !template.allow_extra_products) {
      throw new Error('This product is not allowed in the selected box');
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error('Product quantity must be a positive integer');
    }

    if (rule && (quantity < rule.min_quantity || quantity > rule.max_quantity)) {
      throw new Error(
        `Invalid quantity for ${rule.product.name}. Allowed: ${rule.min_quantity}-${rule.max_quantity}`
      );
    }

    const product = await MixzoProduct.findOne({
      where: {
        id: item.product_id,
        is_active: true,
      },
    });

    if (!product) {
      throw new Error('One or more selected products are unavailable');
    }

    if (product.stock_quantity < quantity) {
      throw new Error(`Insufficient stock for ${product.name}`);
    }

    const unitPrice = Number(product.sale_price);
    const lineTotal = Number((unitPrice * quantity).toFixed(2));

    productsTotal += lineTotal;

    calculatedItems.push({
      product_id: product.id,
      quantity,
      unit_price: unitPrice,
      line_total: lineTotal,
    });
  }

  const basePrice =
    template && template.pricing_mode === 'BASE_PLUS_PRODUCTS'
      ? Number(template.base_price)
      : 0;

  const subtotal = Number((basePrice + productsTotal).toFixed(2));
  const boxQuantity = Number(data.quantity || 1);

  if (!Number.isInteger(boxQuantity) || boxQuantity < 1) {
    throw new Error('Box quantity must be a positive integer');
  }

  const total = Number((subtotal * boxQuantity).toFixed(2));

  const transaction = await sequelize.transaction();

  try {
    const customBox = await MixzoCustomBox.create(
      {
        user_id: userId || null,
        guest_token: userId ? null : guestToken,
        template_id: template ? template.id : null,
        box_name: data.box_name || (template ? template.name : 'MIXZO Custom Box'),
        message: data.message || null,
        quantity: boxQuantity,
        subtotal,
        total,
        status: 'READY',
      },
      { transaction }
    );

    for (const item of calculatedItems) {
      await MixzoCustomBoxItem.create(
        {
          custom_box_id: customBox.id,
          ...item,
        },
        { transaction }
      );
    }

    await transaction.commit();

    return getCustomBoxById(customBox.id, userId, guestToken);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const getCustomBoxById = async (id, userId, guestToken = null) => {
  const ownerWhere = buildCustomBoxOwnerWhere(userId, guestToken);
  if (!ownerWhere) throw new Error('Custom box not found');

  const box = await MixzoCustomBox.findOne({
    where: { id, ...ownerWhere },
    include: [
      { model: MixzoBoxTemplate, as: 'template' },
      {
        model: MixzoCustomBoxItem,
        as: 'items',
        include: [
          {
            model: MixzoProduct,
            as: 'product',
            include: [{ model: MixzoProductImage, as: 'images' }],
          },
        ],
      },
    ],
  });

  if (!box) throw new Error('Custom box not found');
  return box;
};

const getMyCustomBoxes = async (userId, guestToken = null) => {
  const ownerWhere = buildCustomBoxOwnerWhere(userId, guestToken);
  if (!ownerWhere) return [];

  return MixzoCustomBox.findAll({
    where: ownerWhere,
    include: [
      { model: MixzoBoxTemplate, as: 'template' },
      { model: MixzoCustomBoxItem, as: 'items' },
    ],
    order: [['created_at', 'DESC']],
  });
};

const deleteCustomBox = async (id, userId, guestToken = null) => {
  const ownerWhere = buildCustomBoxOwnerWhere(userId, guestToken);
  if (!ownerWhere) throw new Error('Custom box not found');

  const box = await MixzoCustomBox.findOne({
    where: { id, ...ownerWhere },
  });

  if (!box) throw new Error('Custom box not found');

  if (['ORDERED', 'CANCELLED'].includes(box.status)) {
    throw new Error('This box cannot be deleted');
  }

  await box.destroy();
  return { message: 'Custom box deleted successfully' };
};

module.exports = {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,

  createSubcategory,
  getSubcategories,
  getSubcategoryById,
  updateSubcategory,
  deleteSubcategory,

  createProduct,
  getProducts,
  getProductById,
  getProductsByCategory,
  getProductsBySubcategory,
  updateProduct,
  deleteProduct,
  deleteProductImage,
  setPrimaryProductImage,

  createBoxTemplate,
  getBoxTemplates,
  getBoxTemplateById,
  updateBoxTemplate,
  deleteBoxTemplate,
  setTemplateProducts,

  createCustomBox,
  getCustomBoxById,
  getMyCustomBoxes,
  deleteCustomBox,
};
