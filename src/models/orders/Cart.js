module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'Cart',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        unique: true,
      },
      coupon_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM('ACTIVE', 'CONVERTED', 'ABANDONED'),
        defaultValue: 'ACTIVE',
        allowNull: false,
      },
      checkout_details: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: {},
      },
    },
    {
      tableName: 'carts',
      timestamps: true,
      underscored: true,
    }
  );
};