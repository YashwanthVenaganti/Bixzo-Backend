module.exports = (sequelize, DataTypes) => {
  const NavigationMenu = sequelize.define(
    'NavigationMenu',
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

      code: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      location: {
        type: DataTypes.ENUM(
          'HEADER',
          'FOOTER',
          'MOBILE',
          'CUSTOM'
        ),
        allowNull: false,
        defaultValue: 'CUSTOM',
      },

      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },

      created_by: {
        type: DataTypes.UUID,
        allowNull: true,
      },

      updated_by: {
        type: DataTypes.UUID,
        allowNull: true,
      },
    },
    {
      tableName: 'navigation_menus',
      timestamps: true,
      underscored: true,
      indexes: [
        { unique: true, fields: ['code'] },
        { fields: ['location'] },
        { fields: ['is_active'] },
      ],
    }
  );

  return NavigationMenu;
};