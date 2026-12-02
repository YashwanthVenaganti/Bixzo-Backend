'use strict';

module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'GuestCart',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      guest_token: {
        type: DataTypes.UUID,
        allowNull: false,
        unique: true,
      },
      status: {
        type: DataTypes.ENUM('ACTIVE', 'CONVERTED', 'ABANDONED'),
        allowNull: false,
        defaultValue: 'ACTIVE',
      },
      converted_user_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      expires_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: 'guest_carts',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['guest_token'], unique: true },
        { fields: ['status'] },
      ],
    }
  );
};
