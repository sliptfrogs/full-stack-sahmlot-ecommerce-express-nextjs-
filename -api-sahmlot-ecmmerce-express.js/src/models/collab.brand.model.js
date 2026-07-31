import { DataTypes } from 'sequelize';
import { sequelize } from '../config/SequelizeORM.js';

export const CollabBrand = sequelize.define('collab_brands_tb', {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  category: {
    type: DataTypes.STRING,
    defaultValue: 'Apparel',
  },
  logo_url: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  website_url: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  display_order: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
});
