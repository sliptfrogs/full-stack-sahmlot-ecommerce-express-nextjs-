import { DataTypes } from 'sequelize';
import { sequelize } from '../config/SequelizeORM.js';
import { User } from './user.model.js';
import { ChatChannel } from './chat.channel.model.js';

export const ChatChannelMember = sequelize.define(
  'chat_channel_member_tb',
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
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: User, key: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    role: {
      type: DataTypes.ENUM('OWNER', 'ADMIN', 'MEMBER'),
      allowNull: false,
      defaultValue: 'MEMBER',
    },
    last_read_message_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    last_read_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    is_muted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    is_pinned: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    tableName: 'chat_channel_member_tb',
    timestamps: true,
    createdAt: 'joined_at',
    updatedAt: 'updated_at',
    indexes: [
      { unique: true, fields: ['channel_id', 'user_id'] },
      { fields: ['user_id'] },
      { fields: ['channel_id'] },
    ],
  },
);
