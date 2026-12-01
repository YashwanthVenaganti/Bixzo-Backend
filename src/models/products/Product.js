
module.exports = (sequelize, DataTypes) => {
  const Product = sequelize.define(
    'Product',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      category_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      name: {
        type: DataTypes.STRING(200),
        allowNull: false,
      },

      slug: {
        type: DataTypes.STRING(220),
        allowNull: false,
        unique: true,
      },

      sku: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },

      short_description: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      base_price: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },

      sale_price: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: true,
      },

      tax_percentage: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0,
      },

      product_type: {
        type: DataTypes.ENUM(
          'READY_MADE',
          'CUSTOMIZABLE'
        ),
        allowNull: false,
        defaultValue: 'READY_MADE',
      },

      status: {
        type: DataTypes.ENUM(
          'DRAFT',
          'ACTIVE',
          'INACTIVE',
          'ARCHIVED'
        ),
        allowNull: false,
        defaultValue: 'DRAFT',
      },

      is_featured: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      is_bestseller: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      is_new_arrival: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      weight: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
      },

      weight_unit: {
        type: DataTypes.STRING(20),
        allowNull: true,
        defaultValue: 'GRAM',
      },

      dimensions: {
        type: DataTypes.JSONB,
        allowNull: true,
      },

      minimum_order_quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },

      maximum_order_quantity: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },

      meta_title: {
        type: DataTypes.STRING(200),
        allowNull: true,
      },

      meta_description: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },

      meta_keywords: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      published_at: {
        type: DataTypes.DATE,
        allowNull: true,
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
      tableName: 'products',
      timestamps: true,
      underscored: true,
      indexes: [
        { unique: true, fields: ['slug'] },
        { unique: true, fields: ['sku'] },
        { fields: ['category_id'] },
        { fields: ['product_type'] },
        { fields: ['status'] },
        { fields: ['is_featured'] },
        { fields: ['is_bestseller'] },
        { fields: ['published_at'] },
      ],
    }
  );

  return Product;
};
