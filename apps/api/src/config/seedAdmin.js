import { User, Category, Brand, Collection } from '../models/index.js';
import { GeneratePassword } from '../utils/PasswordGeneration.util.js';
import { DEFAULT_CATEGORY_TREE } from '../constants/category.enum.js';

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
        console.log(
          `ℹ️  Admin user exists (${adminEmail}) — skipping creation`,
        );
      }
    }

    // 2. Seed the canonical storefront category hierarchy idempotently.
    for (const [rootSlug, childSlugs] of Object.entries(
      DEFAULT_CATEGORY_TREE,
    )) {
      const rootName = rootSlug[0].toUpperCase() + rootSlug.slice(1);
      const [root] = await Category.findOrCreate({
        where: { parent_id: null, slug: rootSlug },
        defaults: { name: rootName, slug: rootSlug, is_active: true },
      });

      for (const childSlug of childSlugs) {
        const childName = childSlug
          .split('-')
          .map((word) => word[0].toUpperCase() + word.slice(1))
          .join('-');
        await Category.findOrCreate({
          where: { parent_id: root.id, slug: childSlug },
          defaults: {
            name: childName,
            slug: childSlug,
            parent_id: root.id,
            is_active: true,
          },
        });
      }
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
      await Collection.create({
        name: 'Daily Essentials',
        slug: 'daily-essentials',
      });
      console.log('📦 Initial default collection seeded into database');
    }
  } catch (error) {
    console.error(
      '❌ Error seeding default admin/categories/brands/collections:',
      error,
    );
  }
};
