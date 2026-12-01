module.exports = (sequelize, DataTypes) => {
    const ProductBoxCategory = sequelize.define(
        'ProductBoxCategory',
        {
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
            },

            parent_id: {
                type: DataTypes.UUID,
                allowNull: true,
                references: {
                    model: 'product_box_categories',
                    key: 'id',
                },
            },

            name: {
                type: DataTypes.STRING(150),
                allowNull: false,
            },

            slug: {
                type: DataTypes.STRING(180),
                allowNull: false,
                unique: true,
            },

            description: {
                type: DataTypes.TEXT,
                allowNull: true,
            },

            display_order: {
                type: DataTypes.INTEGER,
                defaultValue: 0,
            },

            is_active: {
                type: DataTypes.BOOLEAN,
                defaultValue: true,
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
            tableName: 'product_box_categories',
            timestamps: true,
            underscored: true,
            indexes: [
                { fields: ['parent_id'] },
                { fields: ['is_active'] },
            ],
        }
    );

    return ProductBoxCategory;
};