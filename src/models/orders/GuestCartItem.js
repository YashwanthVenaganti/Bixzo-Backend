'use strict';

module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'GuestCartItem',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      guest_cart_id: {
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
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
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
      tableName: 'guest_cart_items',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['guest_cart_id'] },
        { fields: ['item_type', 'reference_id'] },
      ],
    }
  );
};
