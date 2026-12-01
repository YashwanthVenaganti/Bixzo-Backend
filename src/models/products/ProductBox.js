module.exports = (sequelize, DataTypes) => {
  const ProductBox = sequelize.define(
    'ProductBox',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },

      name: {
        type: DataTypes.STRING(200),
        allowNull: false,
      },

      slug: {
        type: DataTypes.STRING(220),
        allowNull: false,
        unique: true,
      },

      sku: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },

      short_description: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

image_url: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      cloudinary_public_id: {
        type: DataTypes.STRING,
        allowNull: true,
      },

images: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: [],
        validate: {
          isValidImages(value) {
            if (!Array.isArray(value)) {
              throw new Error('Images must be an array.');
            }

            if (value.length > 4) {
              throw new Error(
                'A maximum of 4 images is allowed.'
              );
            }

            value.forEach((image) => {
              if (!image || !image.url) {
                throw new Error(
                  'Every image must contain a URL.'
                );
              }
            });
          },
        },
      },
      category_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'product_box_categories',
          key: 'id',
        },
      },

      subcategory_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'product_box_categories',
          key: 'id',
        },
      },

      sub_subcategory_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'product_box_categories',
          key: 'id',
        },
      },

subcategory: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },

      sub_subcategory_label: {
        field: 'sub_subcategory',
        type: DataTypes.STRING(150),
        allowNull: true,
      },
      city: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },

      price: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        validate: {
          min: 0,
        },
      },

      compare_at_price: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: true,
        validate: {
          min: 0,
        },
      },

      status: {
        type: DataTypes.ENUM(
          'DRAFT',
          'PUBLISHED',
          'ARCHIVED'
        ),
        allowNull: false,
        defaultValue: 'DRAFT',
      },

      is_featured: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },

      sort_order: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },

      meta_title: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      meta_description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      created_by: {
        type: DataTypes.UUID,
        allowNull: true,
      },

      updated_by: {
        type: DataTypes.UUID,
        allowNull: true,
      },
    },
    {
      tableName: 'product_boxes',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['slug'], unique: true },
        { fields: ['sku'], unique: true },
        { fields: ['status'] },
        { fields: ['is_featured'] },
        { fields: ['category_id'] },
        { fields: ['subcategory_id'] },
        { fields: ['sub_subcategory_id'] },
        { fields: ['subcategory'] },
        { fields: ['sub_subcategory'] },
        { fields: ['city'] },
      ],
    }
  );

  return ProductBox;
};
