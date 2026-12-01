
module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'MixzoCustomBoxItem',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      custom_box_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      product_id: {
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
    },
    {
      tableName: 'mixzo_custom_box_items',
      timestamps: true,
      underscored: true,
      indexes: [
        {
          unique: true,
          fields: ['custom_box_id', 'product_id'],
        },
      ],
    }
  );
};
