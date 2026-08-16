import { sequelize } from '../src/config/SequelizeORM.js';
import '../src/models/index.js';
import { up } from '../migrations/20260816-category-hierarchy.js';

try {
  await sequelize.authenticate();
  await up(sequelize);
  console.log('Category hierarchy migration completed.');
} finally {
  await sequelize.close();
}
