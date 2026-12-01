module.exports = (sequelize, DataTypes) => {
  const ProductBoxItem = sequelize.define(
    'ProductBoxItem',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      product_box_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      product_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
        validate: {
          min: 1,
        },
      },

      sort_order: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
    },
    {
      tableName: 'product_box_items',
      timestamps: true,
      underscored: true,
      indexes: [
        {
          unique: true,
          fields: ['product_box_id', 'product_id'],
        },
        {
          fields: ['product_id'],
        },
      ],
    }
  );

  return ProductBoxItem;
};