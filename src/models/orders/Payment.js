
module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'Payment',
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
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      payment_method: {
        type: DataTypes.ENUM('COD', 'ONLINE'),
        allowNull: false,
      },
      gateway: {
        type: DataTypes.ENUM('NONE', 'DUMMY'),
        allowNull: false,
        defaultValue: 'NONE',
      },
      transaction_id: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: true,
      },
      amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },
      currency: {
        type: DataTypes.STRING(3),
        defaultValue: 'INR',
      },
      status: {
        type: DataTypes.ENUM(
          'INITIATED',
          'PENDING',
          'SUCCESS',
          'FAILED',
          'REFUNDED'
        ),
        allowNull: false,
        defaultValue: 'PENDING',
      },
      gateway_response: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
      paid_at: DataTypes.DATE,
      failed_at: DataTypes.DATE,
    },
    {
      tableName: 'payments',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['order_id'] },
        { fields: ['user_id'] },
        { fields: ['status'] },
      ],
    }
  );
};
