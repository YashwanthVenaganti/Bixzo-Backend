module.exports = (sequelize, DataTypes) => {
  const SiteSetting = sequelize.define(
    'SiteSetting',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      key: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: true,
      },

      value: {
        type: DataTypes.JSONB,
        allowNull: true,
      },

      group: {
        type: DataTypes.STRING(100),
        allowNull: false,
        defaultValue: 'GENERAL',
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      is_public: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },

      updated_by: {
        type: DataTypes.UUID,
        allowNull: true,
      },
    },
    {
      tableName: 'site_settings',
      timestamps: true,
      underscored: true,
      indexes: [
        { unique: true, fields: ['key'] },
        { fields: ['group'] },
        { fields: ['is_active'] },
      ],
    }
  );

  return SiteSetting;
};