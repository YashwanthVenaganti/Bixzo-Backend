
module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'MixzoProduct',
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
      subcategory_id: {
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
      short_description: DataTypes.STRING(500),
      description: DataTypes.TEXT,
      specifications: {
        type: DataTypes.JSONB,
        defaultValue: {},
      },
      price: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },
      discount_type: {
        type: DataTypes.ENUM('PERCENTAGE', 'FIXED'),
        allowNull: false,
        defaultValue: 'PERCENTAGE',
      },
      discount_value: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },
      sale_price: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },
      stock_quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      city: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      is_featured: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      sort_order: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      views_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      sold_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
    },
    {
      tableName: 'mixzo_products',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['category_id'] },
        { fields: ['subcategory_id'] },
        { fields: ['is_active', 'created_at'] },
        { fields: ['name'] },
        { fields: ['price'] },
        { fields: ['city'] },
      ],
    }
  );
};
