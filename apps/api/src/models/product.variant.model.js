import { DataTypes } from 'sequelize';
import { sequelize } from '../config/SequelizeORM.js';
import { Product } from './products.model.js';

export const ProductVariant = sequelize.define(
  'ProductVariant',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    product_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Product,
        key: 'id',
      },
    },

    sku: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    color: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    color_hex: {
      type: DataTypes.STRING,
    },

    size: {
      type: DataTypes.ENUM('XS', 'S', 'M', 'L', 'XL', 'XXL'),
      allowNull: false,
    },

    price_cents: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    compare_at_price_cents: {
      type: DataTypes.INTEGER,
    },

    stock_quantity: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },

    image_url: {
      type: DataTypes.TEXT,
    },

    barcode: {
      type: DataTypes.STRING,
    },

    weight_grams: {
      type: DataTypes.INTEGER,
    },

    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    tableName: 'product_variants',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  },
);
