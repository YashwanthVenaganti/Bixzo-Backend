
module.exports = (sequelize, DataTypes) => {
  const NewsletterSubscriber = sequelize.define(
    'NewsletterSubscriber',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      status: {
        type: DataTypes.ENUM(
          'SUBSCRIBED',
          'UNSUBSCRIBED'
        ),
        allowNull: false,
        defaultValue: 'SUBSCRIBED',
      },
      subscribed_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      unsubscribed_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: 'newsletter_subscribers',
      timestamps: true,
      underscored: true,
    }
  );

  return NewsletterSubscriber;
};
