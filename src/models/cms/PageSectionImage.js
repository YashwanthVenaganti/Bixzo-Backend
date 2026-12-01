module.exports = (sequelize, DataTypes) => {
  const PageSectionImage = sequelize.define(
    'PageSectionImage',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      section_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      media_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },

      image_url: {
        type: DataTypes.STRING(1000),
        allowNull: false,
      },

      public_id: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      title: {
        type: DataTypes.STRING(200),
        allowNull: true,
      },

      alt_text: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      caption: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },

      link_url: {
        type: DataTypes.STRING(500),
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

      created_by: {
        type: DataTypes.UUID,
        allowNull: true,
      },
    },
    {
      tableName: 'page_section_images',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['section_id'] },
        { fields: ['display_order'] },
        { fields: ['is_active'] },
      ],
    }
  );

  return PageSectionImage;
};
