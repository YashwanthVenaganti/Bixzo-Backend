
module.exports = (sequelize, DataTypes) => {
  const RefreshToken = sequelize.define(
    'RefreshToken',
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

      session_id: {
        type: DataTypes.UUID,
        allowNull: true,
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

      revoked_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      replaced_by_token_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
    },
    {
      tableName: 'refresh_tokens',
      timestamps: true,
      underscored: true,
      indexes: [
        { unique: true, fields: ['token_hash'] },
        { fields: ['user_id'] },
        { fields: ['session_id'] },
        { fields: ['expires_at'] },
        { fields: ['revoked_at'] },
      ],
    }
  );

  return RefreshToken;
};
