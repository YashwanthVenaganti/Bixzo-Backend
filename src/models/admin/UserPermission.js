module.exports = (sequelize, DataTypes) => {
  const UserPermission = sequelize.define(
    'UserPermission',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      user_id: {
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
      tableName: 'user_permissions',
      timestamps: false,
      underscored: true,
      indexes: [
        { unique: true, fields: ['user_id', 'permission_id'] },
        { fields: ['user_id'] },
        { fields: ['permission_id'] },
      ],
    }
  );

  return UserPermission;
};
