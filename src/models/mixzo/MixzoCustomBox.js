
module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'MixzoCustomBox',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      guest_token: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      template_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      box_name: DataTypes.STRING(200),
      message: DataTypes.TEXT,
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      subtotal: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },
      total: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },
      status: {
        type: DataTypes.ENUM('DRAFT', 'READY', 'ADDED_TO_CART', 'ORDERED', 'CANCELLED'),
        allowNull: false,
        defaultValue: 'DRAFT',
      },
    },
    {
      tableName: 'mixzo_custom_boxes',
      timestamps: true,
      underscored: true,
    }
  );
};
