
module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'MixzoCategory',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      slug: {
        type: DataTypes.STRING(180),
        allowNull: false,
        unique: true,
      },
      description: DataTypes.TEXT,
      image_url: DataTypes.TEXT,
      cloudinary_public_id: DataTypes.STRING,
      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      sort_order: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
    },
    {
      tableName: 'mixzo_categories',
      timestamps: true,
      underscored: true,
    }
  );
};
