
module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'MixzoBoxTemplateProduct',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      template_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      product_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      min_quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      max_quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 10,
      },
      is_required: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
    },
    {
      tableName: 'mixzo_box_template_products',
      timestamps: true,
      underscored: true,
      indexes: [
        {
          unique: true,
          fields: ['template_id', 'product_id'],
        },
      ],
    }
  );
};
