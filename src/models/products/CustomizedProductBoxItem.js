module.exports = (sequelize, DataTypes) => {
  const CustomizedProductBoxItem = sequelize.define(
    'CustomizedProductBoxItem',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      customized_product_box_id: {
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

      original_quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: 0,
        },
      },

      unit_price: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: 0,
        },
      },

      line_total: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: 0,
        },
      },

      is_extra: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      sort_order: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
    },
    {
      tableName: 'customized_product_box_items',
      timestamps: true,
      underscored: true,
      indexes: [
        {
          name: 'customized_product_box_items_box_product_unique',
          unique: true,
          fields: ['customized_product_box_id', 'product_id'],
        },
        {
          name: 'customized_product_box_items_product_id_idx',
          fields: ['product_id'],
        },
      ],
    }
  );

  return CustomizedProductBoxItem;
};
