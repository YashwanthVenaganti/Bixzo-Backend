
module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'OrderItem',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      order_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      item_type: {
        type: DataTypes.ENUM(
          'BIXZO_PRODUCT',
          'PRODUCT_BOX',
          'MIXZO_PRODUCT',
          'MIXZO_CUSTOM_BOX'
        ),
        allowNull: false,
      },
      reference_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      product_name: {
        type: DataTypes.STRING(250),
        allowNull: false,
      },
      sku: DataTypes.STRING(100),
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      unit_price: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },
      line_total: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },
      item_snapshot: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: {},
      },
    },
    {
      tableName: 'order_items',
      timestamps: true,
      underscored: true,
    }
  );
};
