
module.exports = (sequelize, DataTypes) => {
  const ProductAttributeValue = sequelize.define(
    'ProductAttributeValue',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      attribute_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      value: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },

      display_label: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },

      color_code: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },

      display_order: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },

      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      tableName: 'product_attribute_values',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['attribute_id'] },
        { fields: ['is_active'] },
        { fields: ['display_order'] },
        {
          unique: true,
          fields: ['attribute_id', 'value'],
        },
      ],
    }
  );

  return ProductAttributeValue;
};
