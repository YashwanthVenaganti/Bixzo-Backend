
module.exports = (sequelize, DataTypes) => {
  const UserAddress = sequelize.define(
    'UserAddress',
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

      address_type: {
        type: DataTypes.ENUM('HOME', 'WORK', 'OTHER'),
        allowNull: false,
        defaultValue: 'HOME',
      },

      full_name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },

      phone: {
        type: DataTypes.STRING(20),
        allowNull: false,
      },

      address_line_1: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },

      address_line_2: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      landmark: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },

      city: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      state: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      country: {
        type: DataTypes.STRING(100),
        allowNull: false,
        defaultValue: 'India',
      },

      postal_code: {
        type: DataTypes.STRING(20),
        allowNull: false,
      },

      is_default: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      tableName: 'user_addresses',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['user_id'] },
        { fields: ['address_type'] },
        { fields: ['is_default'] },
        { fields: ['is_active'] },
      ],
    }
  );

  return UserAddress;
};
