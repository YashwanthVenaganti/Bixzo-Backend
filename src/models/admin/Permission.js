module.exports = (sequelize, DataTypes) => {
  const Permission = sequelize.define(
    'Permission',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      name: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: true,
      },

      code: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },

      module: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      tableName: 'permissions',
      timestamps: true,
      underscored: true,
      indexes: [
        { unique: true, fields: ['name'] },
        { unique: true, fields: ['code'] },
        { fields: ['module'] },
        { fields: ['is_active'] },
      ],
    }
  );

  return Permission;
};