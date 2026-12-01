
module.exports = (sequelize, DataTypes) => {
  const Delivery = sequelize.define(
    'Delivery',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      order_id: {
        type: DataTypes.UUID,
        allowNull: false,
        unique: true,
      },
      recipient_name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      recipient_email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: { isEmail: true },
      },
      recipient_phone: {
        type: DataTypes.STRING(20),
        allowNull: false,
      },
      address_line_1: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      address_line_2: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      city: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      state: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      postal_code: {
        type: DataTypes.STRING(20),
        allowNull: false,
      },
      country: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      delivery_method: {
        type: DataTypes.ENUM(
          'STANDARD',
          'EXPRESS',
          'SAME_DAY'
        ),
        allowNull: false,
        defaultValue: 'STANDARD',
      },
      courier_name: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },
      tracking_number: {
        type: DataTypes.STRING(150),
        allowNull: true,
        unique: true,
      },
      status: {
        type: DataTypes.ENUM(
          'PENDING',
          'PROCESSING',
          'SHIPPED',
          'OUT_FOR_DELIVERY',
          'DELIVERED',
          'FAILED',
          'RETURNED',
          'CANCELLED'
        ),
        allowNull: false,
        defaultValue: 'PENDING',
      },
      estimated_delivery_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      shipped_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      delivered_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      delivery_notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: 'deliveries',
      timestamps: true,
      underscored: true,
    }
  );

  return Delivery;
};
