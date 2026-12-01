
module.exports = (sequelize, DataTypes) => {
  const UserVerification = sequelize.define(
    'UserVerification',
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

      verification_type: {
        type: DataTypes.ENUM('EMAIL', 'PHONE'),
        allowNull: false,
      },

      code_hash: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },

      expires_at: {
        type: DataTypes.DATE,
        allowNull: false,
      },

      verified_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      attempts: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },

      is_used: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      tableName: 'user_verifications',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['user_id'] },
        { fields: ['verification_type'] },
        { fields: ['expires_at'] },
        { fields: ['is_used'] },
      ],
    }
  );

  return UserVerification;
};
