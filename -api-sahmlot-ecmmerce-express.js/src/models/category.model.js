import { DataTypes } from 'sequelize';
import { sequelize } from '../config/SequelizeORM.js';
import { CategoryEnum, SubcategoryEnum } from '../constants/category.enum.js';

export const Category = sequelize.define(
  'category_tb',
  {
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    main_category: {
      type: DataTypes.ENUM(...Object.values(CategoryEnum)),
      allowNull: true,
    },
    subcategory: {
      type: DataTypes.ENUM(...Object.values(SubcategoryEnum)),
      allowNull: true,
    },
    slug: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    timestamps: true,
    underscored: true,
  },
);

