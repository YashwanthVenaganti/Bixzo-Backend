module.exports = (sequelize, DataTypes) => {
  const SocialMedia = sequelize.define(
    'SocialMedia',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      image_url: {
        type: DataTypes.STRING(1000),
        allowNull: false,
      },

      public_id: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      href: {
        type: DataTypes.STRING(1000),
        allowNull: false,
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
    },
    {
      tableName: 'social_media',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['display_order'] },
        { fields: ['is_active'] },
      ],
    }
  );

  return SocialMedia;
};
