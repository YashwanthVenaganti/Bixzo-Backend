module.exports = (sequelize, DataTypes) => {
  const AdminActivityLog = sequelize.define(
    'AdminActivityLog',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      admin_user_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      action: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },

      module: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      entity_type: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },

      entity_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },

      old_values: {
        type: DataTypes.JSONB,
        allowNull: true,
      },

      new_values: {
        type: DataTypes.JSONB,
        allowNull: true,
      },

      ip_address: {
        type: DataTypes.STRING(45),
        allowNull: true,
      },

      user_agent: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: 'admin_activity_logs',
      timestamps: true,
      updatedAt: false,
      underscored: true,
      indexes: [
        { fields: ['admin_user_id'] },
        { fields: ['module'] },
        { fields: ['action'] },
        { fields: ['entity_type', 'entity_id'] },
        { fields: ['created_at'] },
      ],
    }
  );

  return AdminActivityLog;
};