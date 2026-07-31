import { User, Category, Brand, Collection } from '../models/index.js';
import { GeneratePassword } from '../utils/PasswordGeneration.util.js';
import { CategoryEnum } from '../constants/category.enum.js';

/**
 * Auto-seeds the default Admin user, categories, brands, and collections on app initialization if not present.
 */
export const seedAdminUser = async () => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@gmail.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'yourPassword123';

    // 1. Check if admin user already exists
    const existingAdmin = await User.findOne({ where: { email: adminEmail } });

    if (!existingAdmin) {
      const hashedPassword = await GeneratePassword(adminPassword);
      await User.create({
        email: adminEmail,
        password_hash: hashedPassword,
        role: 'ADMIN',
        isActive: true,
      });
      console.log(`👑 Default Admin account created: ${adminEmail}`);
    } else {
      if (existingAdmin.role !== 'ADMIN') {
        await existingAdmin.update({ role: 'ADMIN' });
        console.log(`👑 Updated user ${adminEmail} to ADMIN role`);
      } else {
        console.log(`ℹ️  Admin user exists (${adminEmail}) — skipping creation`);
      }
    }

    // 2. Seed initial categories if none exist in DB
    const categoryCount = await Category.count();
    if (categoryCount === 0) {
      const defaultCategories = [
        { name: 'Tops', slug: 'tops', main_category: CategoryEnum.CLOTHING },
        { name: 'Shirts', slug: 'shirts', main_category: CategoryEnum.CLOTHING },
        { name: 'Bottoms', slug: 'bottoms', main_category: CategoryEnum.CLOTHING },
        { name: 'Outerwear', slug: 'outerwear', main_category: CategoryEnum.CLOTHING },
        { name: 'Sneakers', slug: 'sneakers', main_category: CategoryEnum.CLOTHING },
      ];
      for (const cat of defaultCategories) {
        await Category.findOrCreate({
          where: { name: cat.name },
          defaults: cat,
        });
      }
      console.log('🏷️  Initial default categories seeded into database');
    }

    // 3. Seed initial default brand if none exist in DB
    const brandCount = await Brand.count();
    if (brandCount === 0) {
      await Brand.create({ name: 'Sahmlot Atelier' });
      console.log('🏷️  Initial default brand seeded into database');
    }

    // 4. Seed initial default collection if none exist in DB
    const collectionCount = await Collection.count();
    if (collectionCount === 0) {
      await Collection.create({ name: 'Daily Essentials', slug: 'daily-essentials' });
      console.log('📦 Initial default collection seeded into database');
    }
  } catch (error) {
    console.error('❌ Error seeding default admin/categories/brands/collections:', error);
  }
};
