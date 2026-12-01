
module.exports = (sequelize, DataTypes) => {
  const ProductAttribute = sequelize.define(
    'ProductAttribute',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      code: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      display_type: {
        type: DataTypes.ENUM(
          'DROPDOWN',
          'RADIO',
          'CHECKBOX',
          'COLOR',
          'TEXT'
        ),
        allowNull: false,
        defaultValue: 'DROPDOWN',
      },

      is_required: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      is_filterable: {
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
      tableName: 'product_attributes',
      timestamps: true,
      underscored: true,
      indexes: [
        { unique: true, fields: ['code'] },
        { fields: ['is_active'] },
        { fields: ['display_order'] },
      ],
    }
  );

  return ProductAttribute;
};
