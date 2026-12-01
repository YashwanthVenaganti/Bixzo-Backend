
module.exports = (sequelize, DataTypes) => {
  const UserSession = sequelize.define(
    'UserSession',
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

      device_name: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },

      device_type: {
        type: DataTypes.ENUM(
          'DESKTOP',
          'MOBILE',
          'TABLET',
          'OTHER'
        ),
        allowNull: false,
        defaultValue: 'OTHER',
      },

      browser: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },

      operating_system: {
        type: DataTypes.STRING(100),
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

      last_activity_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      expires_at: {
        type: DataTypes.DATE,
        allowNull: false,
      },

      revoked_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      tableName: 'user_sessions',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['user_id'] },
        { fields: ['device_type'] },
        { fields: ['expires_at'] },
        { fields: ['is_active'] },
        { fields: ['revoked_at'] },
      ],
    }
  );

  return UserSession;
};
