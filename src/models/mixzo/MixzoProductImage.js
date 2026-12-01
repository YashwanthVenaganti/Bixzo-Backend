
module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'MixzoProductImage',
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
      image_url: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      cloudinary_public_id: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      alt_text: DataTypes.STRING(255),
      is_primary: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      sort_order: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
    },
    {
      tableName: 'mixzo_product_images',
      timestamps: true,
      underscored: true,
    }
  );
};
