import { DataTypes } from 'sequelize';
import { sequelize } from '../config/SequelizeORM.js';

export const Category = sequelize.define(
  'category_tb',
  {
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    parent_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'category_tbs',
        key: 'id',
      },
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    main_category: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    subcategory: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    slug: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  {
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['parent_id', 'slug'],
        name: 'category_tbs_parent_slug_unique',
      },
      {
        fields: ['parent_id', 'is_active'],
        name: 'category_tbs_parent_active_idx',
      },
    ],
  },
);
