
module.exports = (sequelize, DataTypes) => {
  const ProductVariant = sequelize.define(
    'ProductVariant',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      product_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },

      sku: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },

      attributes: {
        type: DataTypes.JSONB,
        allowNull: true,
        defaultValue: {},
      },

      price_adjustment: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },

      sale_price: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: true,
      },

      weight: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
      },

      is_default: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },

      display_order: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
    },
    {
      tableName: 'product_variants',
      timestamps: true,
      underscored: true,
      indexes: [
        { unique: true, fields: ['sku'] },
        { fields: ['product_id'] },
        { fields: ['is_active'] },
        { fields: ['display_order'] },
      ],
    }
  );

  return ProductVariant;
};
