import { DataTypes } from 'sequelize';
import { sequelize } from '../config/SequelizeORM.js';

export const Payment = sequelize.define(
  'Payment',
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true,
    },

    order_id: {
      type: DataTypes.BIGINT,
      allowNull: false,
      unique: true,
    },

    bank_id: {
      type: DataTypes.BIGINT,
      allowNull: true,
    },

    method: {
      type: DataTypes.ENUM('STRIPE', 'FAKE_BANK', 'CASH'),
      allowNull: false,
    },

    amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },

    currency: {
      type: DataTypes.STRING(3),
      allowNull: false,
      defaultValue: 'usd',
    },

    status: {
      type: DataTypes.ENUM(
        'PENDING',
        'PAID',
        'FAILED',
        'EXPIRED',
        'REFUNDED',
        'CANCELLED',
      ),
      allowNull: false,
      defaultValue: 'PENDING',
    },

    transaction_ref: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    stripe_session_id: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true,
    },

    stripe_payment_intent_id: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true,
    },

    paid_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'payment_tb',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  },
);
