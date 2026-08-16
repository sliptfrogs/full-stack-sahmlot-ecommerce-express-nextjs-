import { DataTypes } from 'sequelize';
import { sequelize } from '../config/SequelizeORM.js';
import { User } from './user.model.js';
import { Category } from './category.model.js';
import { Brand } from './brand.model.js';
import { Collection } from './collection.model.js';

export const Product = sequelize.define(
  'Product',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    slug: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    description: {
      type: DataTypes.TEXT,
    },

    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0.00,
    },

    compare_at: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },

    price_cents: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },

    compare_at_price_cents: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    category_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Category,
        key: 'id',
      },
    },

    main_category: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    brand_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Brand,
        key: 'id',
      },
    },

    collection_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: Collection,
        key: 'id',
      },
    },

    created_by: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: 'id',
      },
    },

    subcategory: {
      type: DataTypes.STRING,
    },

    material: {
      type: DataTypes.STRING,
    },

    fit: {
      type: DataTypes.STRING,
    },

    fabric_weight: {
      type: DataTypes.STRING,
    },

    care_instruction: {
      type: DataTypes.TEXT,
    },

    shipping_info: {
      type: DataTypes.TEXT,
    },

    return_policy: {
      type: DataTypes.TEXT,
    },

    minimum_order_quantity: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
    },

    thumbnail_url: {
      type: DataTypes.TEXT,
    },

    status: {
      type: DataTypes.ENUM('DRAFT', 'ACTIVE', 'ARCHIVED'),
      defaultValue: 'DRAFT',
    },

    is_featured: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },

    rating_avg: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },

    reviews_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },

    like_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    tableName: 'products',
    timestamps: true,
    paranoid: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at',
  },
);
