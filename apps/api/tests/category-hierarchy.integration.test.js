import { randomUUID } from 'node:crypto';
import { sequelize } from '../src/config/SequelizeORM.js';
import {
  Brand,
  Category,
  Product,
  ProductVariant,
  User,
} from '../src/models/index.js';
import {
  createProductService,
  getProductFilterOptionsService,
  searchProductsService,
} from '../src/services/product.service.js';
import {
  getCategoryTreeService,
  validateProductCategorySelection,
} from '../src/services/category.service.js';

const describeWithDatabase =
  process.env.RUN_DB_TESTS === 'true' ? describe : describe.skip;

describeWithDatabase('Men/Women category hierarchy integration', () => {
  let testProduct;
  let dressesCategory;

  beforeAll(async () => {
    await sequelize.authenticate();
    dressesCategory = await Category.findOne({
      where: { slug: 'dresses', is_active: true },
      include: [
        {
          model: Category,
          as: 'parent',
          where: { slug: 'women', is_active: true },
          required: true,
        },
      ],
    });
    const [creator, brand] = await Promise.all([
      User.findOne(),
      Brand.findOne(),
    ]);
    const unique = randomUUID();
    testProduct = await createProductService({
      user: { id: creator.id },
      body: {
        title: 'Hierarchy Integration Floral Dress',
        slug: `hierarchy-integration-floral-dress-${unique}`,
        description: 'Temporary integration-test product',
        price: 49,
        price_cents: 4900,
        category_id: dressesCategory.id,
        main_category: 'women',
        brand_id: brand.id,
        status: 'ACTIVE',
      },
    });
    await ProductVariant.create({
      product_id: testProduct.id,
      sku: `TEST-DRESS-${unique}`,
      color: 'Black',
      color_hex: '#000000',
      size: 'M',
      price_cents: 4900,
      stock_quantity: 2,
      is_active: true,
    });
  });

  afterAll(async () => {
    if (testProduct) {
      await ProductVariant.destroy({ where: { product_id: testProduct.id } });
      await Product.destroy({ where: { id: testProduct.id }, force: true });
    }
    await sequelize.close();
  });

  test('exposes exactly the Men and Women roots with separate children', async () => {
    const tree = await getCategoryTreeService();
    expect(tree.map((root) => root.slug).sort()).toEqual(['men', 'women']);
    expect(
      tree.find((root) => root.slug === 'men').children.map((c) => c.slug),
    ).not.toContain('dresses');
    expect(
      tree.find((root) => root.slug === 'women').children.map((c) => c.slug),
    ).toContain('dresses');
  });

  test('returns the temporary dress only within Women and Women/Dresses', async () => {
    const women = await searchProductsService({
      category: 'women',
      limit: 100,
    });
    const dresses = await searchProductsService({
      category: 'women',
      subcategory: 'dresses',
      limit: 100,
    });
    const men = await searchProductsService({ category: 'men', limit: 100 });

    expect(women.products.map((product) => product.id)).toContain(
      testProduct.id,
    );
    expect(dresses.products.map((product) => product.id)).toContain(
      testProduct.id,
    );
    expect(men.products.map((product) => product.id)).not.toContain(
      testProduct.id,
    );
  });

  test('rejects an invalid Men/Dresses combination', async () => {
    await expect(
      searchProductsService({ category: 'men', subcategory: 'dresses' }),
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  test('applies size and color inside Women scope and scopes facets', async () => {
    const result = await searchProductsService({
      category: 'women',
      size: 'M',
      color: 'Black',
      limit: 100,
    });
    const facets = await getProductFilterOptionsService({ category: 'women' });

    expect(result.products.map((product) => product.id)).toContain(
      testProduct.id,
    );
    expect(facets.sizes).toContain('M');
    expect(facets.colors).toContain('Black');
    expect(facets.categories.map((category) => category.slug)).toContain(
      'dresses',
    );
    expect(facets.categories.map((category) => category.slug)).not.toContain(
      'shirts',
    );
  });

  test('backend product validation rejects a mismatched submitted parent', async () => {
    await expect(
      validateProductCategorySelection(dressesCategory.id, 'men'),
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  test('product creation service blocks Men plus Women/Dresses', async () => {
    const [creator, brand] = await Promise.all([
      User.findOne(),
      Brand.findOne(),
    ]);
    await expect(
      createProductService({
        user: { id: creator.id },
        body: {
          title: 'Invalid Hierarchy Product',
          slug: `invalid-hierarchy-${randomUUID()}`,
          price: 10,
          category_id: dressesCategory.id,
          main_category: 'men',
          brand_id: brand.id,
        },
      }),
    ).rejects.toMatchObject({ statusCode: 400 });
  });
});
