import { DataTypes } from 'sequelize';
import { sequelize } from '../config/SequelizeORM.js';

export const NavigationMenu = sequelize.define(
  'navigation_menu_tb',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    label: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    slug: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    parent_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    target_type: {
      type: DataTypes.ENUM('category', 'brand', 'collection', 'route'),
      allowNull: false,
      defaultValue: 'route',
    },
    target_value: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    to: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    columns: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: [],
    },
    feature: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    is_accent: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    position: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
  },
  {
    timestamps: true,
    tableName: 'navigation_menu_tb',
  },
);
