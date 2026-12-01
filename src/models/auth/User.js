
module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    'User',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      first_name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      last_name: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },

      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        set(value) {
          this.setDataValue(
            'email',
            value ? value.trim().toLowerCase() : value
          );
        },
      },

      phone: {
        type: DataTypes.STRING(20),
        allowNull: true,
        unique: true,
      },

      password_hash: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },

      account_type: {
        type: DataTypes.ENUM('CUSTOMER', 'ADMIN', 'SUPER_ADMIN', 'STAFF'),
        allowNull: false,
        defaultValue: 'CUSTOMER',
      },

      status: {
        type: DataTypes.ENUM('PENDING', 'ACTIVE', 'SUSPENDED'),
        allowNull: false,
        defaultValue: 'PENDING',
      },

      email_verified_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      phone_verified_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      last_login_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: 'users',
      timestamps: true,
      underscored: true,
      indexes: [
        { unique: true, fields: ['email'] },
        { unique: true, fields: ['phone'] },
        { fields: ['account_type'] },
        { fields: ['status'] },
      ],
    }
  );

  return User;
};
