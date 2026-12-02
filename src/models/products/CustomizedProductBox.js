module.exports = (sequelize, DataTypes) => {
  const CustomizedProductBox = sequelize.define(
    'CustomizedProductBox',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      product_box_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      base_price: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: 0,
        },
      },

      removed_amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: 0,
        },
      },

      extra_amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: 0,
        },
      },

      total_price: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: 0,
        },
      },

      status: {
        type: DataTypes.ENUM('ACTIVE', 'ADDED_TO_CART', 'ORDERED', 'CANCELLED'),
        allowNull: false,
        defaultValue: 'ACTIVE',
      },
    },
    {
      tableName: 'customized_product_boxes',
      timestamps: true,
      underscored: true,
      indexes: [
        {
          fields: ['user_id', 'product_box_id', 'status'],
        },
        {
          fields: ['product_box_id'],
        },
      ],
    }
  );

  return CustomizedProductBox;
};
