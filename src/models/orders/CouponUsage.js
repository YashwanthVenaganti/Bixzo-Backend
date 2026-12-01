module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'CouponUsage',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      coupon_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      order_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      discount_amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },
    },
    {
      tableName: 'coupon_usages',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['coupon_id'] },
        { fields: ['user_id'] },
        { unique: true, fields: ['coupon_id', 'order_id'] },
      ],
    }
  );
};