module.exports = (sequelize, DataTypes) => {
  const RolePermission = sequelize.define(
    'RolePermission',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      role_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      permission_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      assigned_by: {
        type: DataTypes.UUID,
        allowNull: true,
      },

      assigned_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      tableName: 'role_permissions',
      timestamps: true,
      underscored: true,
      indexes: [
        {
          unique: true,
          fields: ['role_id', 'permission_id'],
        },
        { fields: ['permission_id'] },
        { fields: ['assigned_by'] },
      ],
    }
  );

  return RolePermission;
};