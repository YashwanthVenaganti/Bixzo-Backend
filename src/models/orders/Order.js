
module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'Order',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      order_number: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM(
          'PENDING',
          'CONFIRMED',
          'PROCESSING',
          'SHIPPED',
          'OUT_FOR_DELIVERY',
          'DELIVERED',
          'NOT_DELIVERED',
          'CANCELLED',
          'RETURNED'
        ),
        defaultValue: 'PENDING',
        allowNull: false,
      },
      payment_method: {
        type: DataTypes.ENUM('COD', 'ONLINE'),
        allowNull: false,
      },
      payment_status: {
        type: DataTypes.ENUM(
          'PENDING',
          'PAID',
          'FAILED',
          'REFUNDED'
        ),
        defaultValue: 'PENDING',
        allowNull: false,
      },
      payment_reference: DataTypes.STRING(150),
      subtotal: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },
      discount_amount: {
        type: DataTypes.DECIMAL(12, 2),
        defaultValue: 0,
      },
      shipping_amount: {
        type: DataTypes.DECIMAL(12, 2),
        defaultValue: 0,
      },
      tax_amount: {
        type: DataTypes.DECIMAL(12, 2),
        defaultValue: 0,
      },
      total_amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },
      currency: {
        type: DataTypes.STRING(3),
        defaultValue: 'INR',
      },
      shipping_address: {
        type: DataTypes.JSONB,
        allowNull: false,
      },
      coupon_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },

      coupon_code: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },
      billing_address: {
        type: DataTypes.JSONB,
        allowNull: false,
      },
      customer_note: DataTypes.TEXT,
      delivery_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      delivery_time_slot: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      placed_at: DataTypes.DATE,
      cancelled_at: DataTypes.DATE,
    },
    {
      tableName: 'orders',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['user_id', 'created_at'] },
        { fields: ['status'] },
        { fields: ['payment_status'] },
      ],
    }
  );
};
