import { DataTypes } from 'sequelize';
import { sequelize } from '../config/SequelizeORM.js';
import { User } from './user.model.js';

export const Order = sequelize.define(
  'order_tb',
  {
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: 'id',
      },
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    shipping_first_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    shipping_last_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    shipping_address: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    shipping_city: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    shipping_state: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    shipping_zip_code: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    shipping_country: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM(
        'PENDING',
        'PAID',
        'PROCESSING',
        'SHIPPED',
        'DELIVERED',
        'CANCELLED',
        'FAILED',
      ),
      defaultValue: 'PENDING',
      allowNull: false,
    },
    payment_method: {
      type: DataTypes.ENUM('CREDIT_CARD', 'STRIPE', 'CASH'),
      defaultValue: 'STRIPE',
      allowNull: false,
    },
    subtotal_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    discount_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    total_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    coupon_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  { timestamps: true },
);
