import { DataTypes } from 'sequelize';
import { sequelize } from '../config/SequelizeORM.js';
import { User } from './user.model.js';
import { ChatChannel } from './chat.channel.model.js';

export const ChatMessage = sequelize.define(
  'chat_message_tb',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    channel_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: ChatChannel, key: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    sender_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: User, key: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    parent_message_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'chat_message_tb', key: 'id' },
      comment: 'Thread/reply: points to parent message',
    },
    body: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Message text body (null for file-only messages)',
    },
    type: {
      type: DataTypes.ENUM('TEXT', 'FILE', 'IMAGE', 'SYSTEM'),
      allowNull: false,
      defaultValue: 'TEXT',
    },
    is_edited: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    is_deleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    deleted_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    edited_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    metadata: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: null,
    },
  },
  {
    tableName: 'chat_message_tb',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      { fields: ['channel_id', 'created_at'] },
      { fields: ['sender_id'] },
      { fields: ['parent_message_id'] },
      { fields: ['channel_id', 'parent_message_id'] },
    ],
  },
);
