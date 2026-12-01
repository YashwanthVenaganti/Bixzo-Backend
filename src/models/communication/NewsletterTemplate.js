module.exports = (sequelize, DataTypes) => {
  const NewsletterTemplate = sequelize.define(
    'NewsletterTemplate',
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
      subject: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      html_content: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      text_content: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM('DRAFT', 'ACTIVE', 'ARCHIVED'),
        allowNull: false,
        defaultValue: 'ACTIVE',
      },
      created_by: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      last_sent_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: 'newsletter_templates',
      timestamps: true,
      underscored: true,
    }
  );

  return NewsletterTemplate;
};
