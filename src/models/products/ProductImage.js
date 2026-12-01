
module.exports = (sequelize, DataTypes) => {
  const ProductImage = sequelize.define(
    'ProductImage',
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

      variant_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },

      image_url: {
        type: DataTypes.STRING(1000),
        allowNull: false,
      },

      public_id: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      alt_text: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      image_type: {
        type: DataTypes.ENUM(
          'MAIN',
          'GALLERY',
          'THUMBNAIL',
          'LIFESTYLE',
          'DETAIL'
        ),
        allowNull: false,
        defaultValue: 'GALLERY',
      },

      display_order: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },

      is_primary: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      tableName: 'product_images',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['product_id'] },
        { fields: ['variant_id'] },
        { fields: ['image_type'] },
        { fields: ['display_order'] },
        { fields: ['is_primary'] },
      ],
    }
  );

  return ProductImage;
};
