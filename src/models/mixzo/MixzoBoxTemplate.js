
module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'MixzoBoxTemplate',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      slug: {
        type: DataTypes.STRING(180),
        allowNull: false,
        unique: true,
      },
      description: DataTypes.TEXT,
      image_url: DataTypes.TEXT,
      cloudinary_public_id: DataTypes.STRING,
      base_price: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },
      min_items: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      max_items: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 10,
      },
      pricing_mode: {
        type: DataTypes.ENUM('BASE_PLUS_PRODUCTS', 'PRODUCTS_ONLY'),
        allowNull: false,
        defaultValue: 'BASE_PLUS_PRODUCTS',
      },
      allow_extra_products: {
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
    },
    {
      tableName: 'mixzo_box_templates',
      timestamps: true,
      underscored: true,
    }
  );
};
