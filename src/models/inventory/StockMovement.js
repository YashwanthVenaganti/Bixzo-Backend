
module.exports = (sequelize, DataTypes) => {
  const StockMovement = sequelize.define(
    'StockMovement',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      inventory_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      movement_type: {
        type: DataTypes.ENUM(
          'STOCK_IN',
          'STOCK_OUT',
          'RESERVE',
          'RELEASE',
          'ADJUSTMENT',
          'TRANSFER_IN',
          'TRANSFER_OUT',
          'DAMAGE'
        ),
        allowNull: false,
      },
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: { min: 1 },
      },
      reference_type: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },
      reference_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      source_warehouse_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      destination_warehouse_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      performed_by: {
        type: DataTypes.UUID,
        allowNull: true,
      },
    },
    {
      tableName: 'stock_movements',
      timestamps: true,
      underscored: true,
    }
  );

  return StockMovement;
};
