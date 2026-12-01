module.exports = (sequelize, DataTypes) => {
  const Testimonial = sequelize.define(
    'Testimonial',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      testimonial: {
        type: DataTypes.TEXT,
        allowNull: false,
      },

      customer_name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },

      organization: {
        type: DataTypes.STRING(200),
        allowNull: true,
      },

      display_order: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },

      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      tableName: 'testimonials',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['display_order'] },
        { fields: ['is_active'] },
      ],
    }
  );

  return Testimonial;
};
