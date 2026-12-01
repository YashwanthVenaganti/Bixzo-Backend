
module.exports = (sequelize, DataTypes) => {
    const Media = sequelize.define(
        'Media',
        {
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
            },
            title: {
                type: DataTypes.STRING(200),
                allowNull: true,
            },
            original_name: {
                type: DataTypes.STRING(255),
                allowNull: false,
            },
            file_name: {
                type: DataTypes.STRING(255),
                allowNull: false,
                unique: true,
            },
            mime_type: {
                type: DataTypes.STRING(100),
                allowNull: false,
            },
            media_type: {
                type: DataTypes.ENUM(
                    'IMAGE',
                    'VIDEO',
                    'DOCUMENT',
                    'OTHER'
                ),
                allowNull: false,
            },
            file_size: {
                type: DataTypes.BIGINT,
                allowNull: false,
            },
            storage_path: {
                type: DataTypes.STRING(500),
                allowNull: false,
            },
            public_url: {
                type: DataTypes.STRING(1000),
                allowNull: false,
            },
            alt_text: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            caption: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            cloudinary_public_id: {
                type: DataTypes.STRING,
                allowNull: false,
                unique: true,
            },
            folder: {
                type: DataTypes.STRING(150),
                allowNull: true,
            },
            uploaded_by: {
                type: DataTypes.UUID,
                allowNull: true,
            },
        },
        {
            tableName: 'media',
            timestamps: true,
            underscored: true,
        }
    );

    return Media;
};
