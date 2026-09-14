import { DataTypes } from 'sequelize';
import { sequelize } from '../config/SequelizeORM.js';
import { User } from './user.model.js';

export const ChatChannel = sequelize.define(
  'chat_channel_tb',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Channel/group name. Null for DM channels (derived from members).',
    },
    slug: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    type: {
      type: DataTypes.ENUM('DM', 'GROUP', 'CHANNEL'),
      allowNull: false,
      defaultValue: 'CHANNEL',
    },
    avatar_url: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    is_private: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    is_archived: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    created_by: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: User, key: 'id' },
    },
  },
  {
    tableName: 'chat_channel_tb',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      { fields: ['type'] },
      { fields: ['created_by'] },
    ],
  },
);
