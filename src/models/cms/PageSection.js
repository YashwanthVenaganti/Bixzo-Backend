module.exports = (sequelize, DataTypes) => {
  const PageSection = sequelize.define(
    'PageSection',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      page_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      title: {
        type: DataTypes.STRING(200),
        allowNull: true,
      },

      section_type: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      section_key: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },

      content: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: {},
      },

      settings: {
        type: DataTypes.JSONB,
        allowNull: true,
        defaultValue: {},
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

      updated_by: {
        type: DataTypes.UUID,
        allowNull: true,
      },
    },
    {
      tableName: 'page_sections',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['page_id'] },
        { fields: ['section_type'] },
        { fields: ['display_order'] },
        { fields: ['is_active'] },
      ],
    }
  );

  return PageSection;
};