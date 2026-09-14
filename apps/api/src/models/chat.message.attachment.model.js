import { DataTypes } from 'sequelize';
import { sequelize } from '../config/SequelizeORM.js';
import { ChatMessage } from './chat.message.model.js';

export const ChatMessageAttachment = sequelize.define(
  'chat_message_attachment_tb',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    message_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: ChatMessage, key: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    url: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    public_id: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    original_name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    mime_type: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    size_bytes: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    width: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    height: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
  },
  {
    tableName: 'chat_message_attachment_tb',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    indexes: [{ fields: ['message_id'] }],
  },
);
