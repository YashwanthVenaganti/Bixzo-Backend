
const { Op } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  const Inventory = sequelize.define(
    'Inventory',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      product_type: {
        type: DataTypes.ENUM('PRODUCT', 'PRODUCT_BOX', 'MIXZO_PRODUCT'),
        allowNull: false,
        defaultValue: 'PRODUCT',
      },
      product_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      product_box_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      mixzo_product_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      product_variant_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      warehouse_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      quantity_on_hand: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: { min: 0 },
      },
      quantity_reserved: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: { min: 0 },
      },
      quantity_damaged: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: { min: 0 },
      },
      reorder_level: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: { min: 0 },
      },
    },
    {
      tableName: 'inventories',
      timestamps: true,
      underscored: true,
      validate: {
        validProductTarget() {
          if (this.product_type === 'PRODUCT') {
            if (!this.product_id || this.product_box_id || this.mixzo_product_id) {
              throw new Error(
                'PRODUCT inventory must reference product_id only.'
              );
            }
          } else if (this.product_type === 'PRODUCT_BOX') {
            if (
              !this.product_box_id ||
              this.product_id ||
              this.mixzo_product_id ||
              this.product_variant_id
            ) {
              throw new Error(
                'PRODUCT_BOX inventory must reference product_box_id only without a variant.'
              );
            }
          } else if (this.product_type === 'MIXZO_PRODUCT') {
            if (
              !this.mixzo_product_id ||
              this.product_id ||
              this.product_box_id ||
              this.product_variant_id
            ) {
              throw new Error(
                'MIXZO_PRODUCT inventory must reference mixzo_product_id only without a variant.'
              );
            }
          }
        },
      },
      indexes: [
        {
          fields: ['product_type'],
          name: 'inventory_product_type_idx',
        },
        {
          unique: true,
          fields: ['product_id', 'product_variant_id', 'warehouse_id'],
          name: 'inventory_product_with_variant_warehouse_unique',
          where: {
            product_id: { [Op.ne]: null },
            product_variant_id: { [Op.ne]: null },
          },
        },
        {
          unique: true,
          fields: ['product_id', 'warehouse_id'],
          name: 'inventory_product_no_variant_warehouse_unique',
          where: {
            product_id: { [Op.ne]: null },
            product_variant_id: null,
          },
        },
        {
          unique: true,
          fields: ['product_box_id', 'warehouse_id'],
          name: 'inventory_product_box_warehouse_unique',
          where: {
            product_box_id: { [Op.ne]: null },
          },
        },
        {
          unique: true,
          fields: ['mixzo_product_id', 'warehouse_id'],
          name: 'inventory_mixzo_product_warehouse_unique',
          where: {
            mixzo_product_id: { [Op.ne]: null },
          },
        },
      ],
    }
  );

  return Inventory;
};
