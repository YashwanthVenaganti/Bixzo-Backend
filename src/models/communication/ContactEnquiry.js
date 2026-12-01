
module.exports = (sequelize, DataTypes) => {
  const ContactEnquiry = sequelize.define(
    'ContactEnquiry',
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
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: { isEmail: true },
      },
      phone: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      subject: {
        type: DataTypes.STRING(200),
        allowNull: true,
      },
      message: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM(
          'NEW',
          'IN_PROGRESS',
          'RESOLVED',
          'CLOSED'
        ),
        allowNull: false,
        defaultValue: 'NEW',
      },
      admin_notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      assigned_to: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      resolved_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: 'contact_enquiries',
      timestamps: true,
      underscored: true,
    }
  );

  return ContactEnquiry;
};
