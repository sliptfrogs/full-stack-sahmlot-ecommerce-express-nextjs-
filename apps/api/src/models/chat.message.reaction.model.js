import { DataTypes } from 'sequelize';
import { sequelize } from '../config/SequelizeORM.js';
import { User } from './user.model.js';
import { ChatMessage } from './chat.message.model.js';

export const ChatMessageReaction = sequelize.define(
  'chat_message_reaction_tb',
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
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: User, key: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    emoji: {
      type: DataTypes.STRING(16),
      allowNull: false,
      comment: 'Unicode emoji string e.g. 👍 ❤️ 😂',
    },
  },
  {
    tableName: 'chat_message_reaction_tb',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    indexes: [
      { unique: true, fields: ['message_id', 'user_id', 'emoji'] },
      { fields: ['message_id'] },
      { fields: ['user_id'] },
    ],
  },
);
