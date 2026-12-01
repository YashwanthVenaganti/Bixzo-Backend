
module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'Invoice',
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
      invoice_number: {
        type: DataTypes.STRING(60),
        allowNull: false,
        unique: true,
      },
      invoice_url: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      cloudinary_public_id: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      issued_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      emailed_at: DataTypes.DATE,
      email_status: {
        type: DataTypes.ENUM('PENDING', 'SENT', 'FAILED'),
        defaultValue: 'PENDING',
      },
    },
    {
      tableName: 'invoices',
      timestamps: true,
      underscored: true,
    }
  );
};
