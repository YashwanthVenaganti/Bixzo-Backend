module.exports = (sequelize, DataTypes) => {
  const SeoMetadata = sequelize.define(
    'SeoMetadata',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      entity_type: {
        type: DataTypes.ENUM(
          'PAGE',
          'PRODUCT',
          'PRODUCT_BOX',
          'MIXZO_PRODUCT',
          'MIXZO_CATEGORY',
          'MIXZO_TEMPLATE'
        ),
        allowNull: false,
      },

      entity_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      seo_title: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },

      meta_description: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },

      focus_keyword: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },

      keywords: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: [],
      },

      canonical_url: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      robots_index: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },

      robots_follow: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },

      og_title: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      og_description: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },

      og_image_url: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      og_type: {
        type: DataTypes.ENUM(
          'website',
          'article',
          'product'
        ),
        allowNull: false,
        defaultValue: 'website',
      },

      twitter_card: {
        type: DataTypes.ENUM(
          'summary',
          'summary_large_image'
        ),
        allowNull: false,
        defaultValue: 'summary_large_image',
      },

      twitter_title: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      twitter_description: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },

      twitter_image_url: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      structured_data: {
        type: DataTypes.JSONB,
        allowNull: true,
      },

      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },

      created_by: {
        type: DataTypes.UUID,
        allowNull: true,
      },

      updated_by: {
        type: DataTypes.UUID,
        allowNull: true,
      },
    },
    {
      tableName: 'seo_metadata',
      timestamps: true,
      underscored: true,
      indexes: [
        {
          unique: true,
          fields: ['entity_type', 'entity_id'],
        },
        {
          fields: ['entity_type'],
        },
        {
          fields: ['is_active'],
        },
      ],
    }
  );

  return SeoMetadata;
};