const { Op } = require('sequelize');

const {
  SeoMetadata,
  Page,
  Product,
  ProductBox,
  MixzoProduct,
  MixzoCategory,
  MixzoBoxTemplate,
} = require('../models');

const ENTITY_TYPES = [
  'PAGE',
  'PRODUCT',
  'PRODUCT_BOX',
  'MIXZO_PRODUCT',
  'MIXZO_CATEGORY',
  'MIXZO_TEMPLATE',
];

const PUBLIC_SEO_ATTRIBUTES = [
  'entity_type',
  'entity_id',
  'seo_title',
  'meta_description',
  'focus_keyword',
  'keywords',
  'canonical_url',
  'robots_index',
  'robots_follow',
  'og_title',
  'og_description',
  'og_image_url',
  'og_type',
  'twitter_card',
  'twitter_title',
  'twitter_description',
  'twitter_image_url',
  'structured_data',
];

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const SLUG_MODEL_MAP = {
  PAGE: Page,
  PRODUCT: Product,
  PRODUCT_BOX: ProductBox,
  MIXZO_PRODUCT: MixzoProduct,
  MIXZO_CATEGORY: MixzoCategory,
  MIXZO_TEMPLATE: MixzoBoxTemplate,
};

const normalizeEntityType = (entityType) =>
  String(entityType || '')
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, '_');

const validateEntityType = (entityType) => {
  const normalized = normalizeEntityType(entityType);

  if (!ENTITY_TYPES.includes(normalized)) {
    throw new Error('Invalid SEO entity type');
  }

  return normalized;
};

const attachEntityDetails = async (normalizedEntityType, seoRows) => {
  const model = SLUG_MODEL_MAP[normalizedEntityType];
  if (!model || seoRows.length === 0) {
    return seoRows.map((row) => (typeof row.toJSON === 'function' ? row.toJSON() : row));
  }

  const entityIds = [...new Set(seoRows.map((row) => row.entity_id))];
  const entities = await model.findAll({
    where: { id: { [Op.in]: entityIds } },
  });

  const entityMap = new Map(
    entities.map((item) => [item.id, typeof item.toJSON === 'function' ? item.toJSON() : item])
  );

  return seoRows.map((row) => {
    const plainRow = typeof row.toJSON === 'function' ? row.toJSON() : row;
    return {
      ...plainRow,
      entity: entityMap.get(plainRow.entity_id) || null,
    };
  });
};

const buildEntityLookupWhere = async (
  normalizedEntityType,
  entityIdentifier,
  onlyActive = false
) => {
  const term = String(entityIdentifier || '').trim();
  const baseWhere = {
    entity_type: normalizedEntityType,
    ...(onlyActive ? { is_active: true } : {}),
  };

  if (UUID_REGEX.test(term)) {
    return { ...baseWhere, entity_id: term };
  }

  const spacedTerm = term.replace(/[-_]+/g, ' ');
  const entityModel = SLUG_MODEL_MAP[normalizedEntityType];
  const matchedIds = [];

  if (entityModel) {
    const slugMatch = await entityModel.findOne({
      where: {
        slug: { [Op.iLike]: term },
      },
      attributes: ['id'],
    });
    if (slugMatch) {
      matchedIds.push(slugMatch.id);
    }
  }

  const orConditions = [
    { seo_title: { [Op.iLike]: term } },
    { seo_title: { [Op.iLike]: spacedTerm } },
  ];

  if (matchedIds.length > 0) {
    orConditions.push({ entity_id: { [Op.in]: matchedIds } });
  }

  return {
    ...baseWhere,
    [Op.or]: orConditions,
  };
};

const getPublicSeoByEntityType = async (entityType) => {
  const normalizedEntityType = validateEntityType(entityType);

  const rows = await SeoMetadata.findAll({
    where: {
      entity_type: normalizedEntityType,
      is_active: true,
    },
    attributes: PUBLIC_SEO_ATTRIBUTES,
    order: [['created_at', 'DESC']],
  });

  return attachEntityDetails(normalizedEntityType, rows);
};

const getPublicSeo = async (entityType, entityId) => {
  const normalizedEntityType = validateEntityType(entityType);
  const where = await buildEntityLookupWhere(
    normalizedEntityType,
    entityId,
    true
  );

  const seo = await SeoMetadata.findOne({
    where,
    attributes: PUBLIC_SEO_ATTRIBUTES,
  });

  if (!seo) {
    return null;
  }

  const [enriched] = await attachEntityDetails(normalizedEntityType, [seo]);
  return enriched;
};

const getSeoById = async (id) => {
  const seo = await SeoMetadata.findByPk(id);

  if (!seo) {
    throw new Error('SEO metadata not found');
  }

  return seo;
};

const getSeoListByEntityType = async (entityType) => {
  const normalizedEntityType = validateEntityType(entityType);

  const rows = await SeoMetadata.findAll({
    where: {
      entity_type: normalizedEntityType,
    },
    order: [['created_at', 'DESC']],
  });

  return attachEntityDetails(normalizedEntityType, rows);
};

const getSeoByEntity = async (entityType, entityId) => {
  const normalizedEntityType = validateEntityType(entityType);
  const where = await buildEntityLookupWhere(
    normalizedEntityType,
    entityId,
    false
  );

  const seo = await SeoMetadata.findOne({ where });

  if (!seo) {
    throw new Error('SEO metadata not found');
  }

  const [enriched] = await attachEntityDetails(normalizedEntityType, [seo]);
  return enriched;
};

const createSeo = async (data, userId) => {
  const normalizedEntityType = validateEntityType(data.entity_type);

  const existing = await SeoMetadata.findOne({
    where: {
      entity_type: normalizedEntityType,
      entity_id: data.entity_id,
    },
  });

  if (existing) {
    throw new Error('SEO metadata already exists for this content');
  }

  return SeoMetadata.create({
    ...data,
    entity_type: normalizedEntityType,
    created_by: userId,
    updated_by: userId,
  });
};

const updateSeo = async (id, data, userId) => {
  const seo = await SeoMetadata.findByPk(id);

  if (!seo) {
    throw new Error('SEO metadata not found');
  }

  if (data.entity_type || data.entity_id) {
    throw new Error('Entity type and entity ID cannot be changed');
  }

  await seo.update({
    ...data,
    updated_by: userId,
  });

  return seo;
};

const upsertSeo = async (data, userId) => {
  const normalizedEntityType = validateEntityType(data.entity_type);

  const [seo, created] = await SeoMetadata.findOrCreate({
    where: {
      entity_type: normalizedEntityType,
      entity_id: data.entity_id,
    },
    defaults: {
      ...data,
      entity_type: normalizedEntityType,
      created_by: userId,
      updated_by: userId,
    },
  });

  if (!created) {
    const updateData = { ...data };

    delete updateData.entity_type;
    delete updateData.entity_id;

    await seo.update({
      ...updateData,
      updated_by: userId,
    });
  }

  return {
    seo,
    created,
  };
};

const getAllSeo = async (query = {}) => {
  const page = Math.max(Number(query.page) || 1, 1);

  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 100);

  const where = {};

  if (query.entity_type) {
    where.entity_type = validateEntityType(query.entity_type);
  }

  if (query.is_active !== undefined) {
    where.is_active = query.is_active === 'true';
  }

  if (query.search) {
    where[Op.or] = [
      {
        seo_title: {
          [Op.iLike]: `%${query.search}%`,
        },
      },
      {
        meta_description: {
          [Op.iLike]: `%${query.search}%`,
        },
      },
      {
        focus_keyword: {
          [Op.iLike]: `%${query.search}%`,
        },
      },
    ];
  }

  const result = await SeoMetadata.findAndCountAll({
    where,
    limit,
    offset: (page - 1) * limit,
    order: [['created_at', 'DESC']],
  });

  return {
    total: result.count,
    page,
    limit,
    totalPages: Math.ceil(result.count / limit),
    seoRecords: result.rows,
  };
};

const deleteSeo = async (id) => {
  const seo = await SeoMetadata.findByPk(id);

  if (!seo) {
    throw new Error('SEO metadata not found');
  }

  await seo.destroy();

  return {
    message: 'SEO metadata deleted successfully',
  };
};

const updateSeoStatus = async (id, isActive, userId) => {
  const seo = await SeoMetadata.findByPk(id);

  if (!seo) {
    throw new Error('SEO metadata not found');
  }

  seo.is_active = isActive;
  seo.updated_by = userId;

  await seo.save();

  return seo;
};

module.exports = {
  getPublicSeoByEntityType,
  getPublicSeo,
  getSeoById,
  getSeoListByEntityType,
  getSeoByEntity,
  createSeo,
  updateSeo,
  upsertSeo,
  getAllSeo,
  deleteSeo,
  updateSeoStatus,
};