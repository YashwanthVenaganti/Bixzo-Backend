module.exports = (sequelize, DataTypes) => {
  const NavigationItem = sequelize.define(
    'NavigationItem',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      menu_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      parent_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },

      label: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },

      url: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },

      link_type: {
        type: DataTypes.ENUM(
          'INTERNAL',
          'EXTERNAL',
          'PAGE',
          'CATEGORY',
          'CUSTOM'
        ),
        allowNull: false,
        defaultValue: 'INTERNAL',
      },

      target: {
        type: DataTypes.ENUM('_self', '_blank'),
        allowNull: false,
        defaultValue: '_self',
      },

      icon: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },

      display_order: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },

      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },

      open_in_new_tab: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      tableName: 'navigation_items',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['menu_id'] },
        { fields: ['parent_id'] },
        { fields: ['display_order'] },
        { fields: ['is_active'] },
      ],
    }
  );

  return NavigationItem;
};