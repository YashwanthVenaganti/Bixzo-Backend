
module.exports = (sequelize, DataTypes) => {
  const PasswordResetToken = sequelize.define(
    'PasswordResetToken',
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

      token_hash: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
      },

      expires_at: {
        type: DataTypes.DATE,
        allowNull: false,
      },

      used_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      is_used: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      tableName: 'password_reset_tokens',
      timestamps: true,
      underscored: true,
      indexes: [
        { unique: true, fields: ['token_hash'] },
        { fields: ['user_id'] },
        { fields: ['expires_at'] },
        { fields: ['is_used'] },
      ],
    }
  );

  return PasswordResetToken;
};
