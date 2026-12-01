module.exports = (sequelize, DataTypes) => {
  const Page = sequelize.define(
    'Page',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      title: {
        type: DataTypes.STRING(200),
        allowNull: false,
      },

      slug: {
        type: DataTypes.STRING(200),
        allowNull: false,
        unique: true,
      },

      page_type: {
        type: DataTypes.ENUM(
          'HOME',
          'ABOUT',
          'CONTACT',
          'STANDARD',
          'CUSTOM'
        ),
        allowNull: false,
        defaultValue: 'STANDARD',
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      status: {
        type: DataTypes.ENUM(
          'DRAFT',
          'PUBLISHED',
          'ARCHIVED'
        ),
        allowNull: false,
        defaultValue: 'DRAFT',
      },

      is_homepage: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      published_at: {
        type: DataTypes.DATE,
        allowNull: true,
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
      tableName: 'pages',
      timestamps: true,
      underscored: true,
      indexes: [
        { unique: true, fields: ['slug'] },
        { fields: ['page_type'] },
        { fields: ['status'] },
        { fields: ['is_homepage'] },
      ],
    }
  );

  return Page;
};