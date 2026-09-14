import { DataTypes } from 'sequelize';
import { sequelize } from '../config/SequelizeORM.js';
import { User } from './user.model.js';

export const ChatReadReceipt = sequelize.define(
  'chat_read_receipt_tb',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    channel_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: User, key: 'id' },
      onDelete: 'CASCADE',
    },
    message_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    read_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: 'chat_read_receipt_tb',
    timestamps: false,
    indexes: [
      { unique: true, fields: ['channel_id', 'user_id', 'message_id'] },
      { fields: ['channel_id', 'user_id'] },
      { fields: ['message_id'] },
    ],
  },
);
