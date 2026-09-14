import request from 'supertest';
import app from '../app.js';
import { sequelize } from '../src/config/SequelizeORM.js';
import { User, Product, Category, Brand, ProductVariant, Cart, CartItems } from '../src/models/index.js';
import jwt from 'jsonwebtoken';

describe('Checkout Flow Integration Tests', () => {
  let token;
  let testUser;
  let outOfStockProduct;
  let outOfStockVariant;

  beforeAll(async () => {
    // Setup test DB data
    testUser = await User.create({
      email: 'test_checkout@example.com',
      password: 'password123',
      role: 'USER',
      auth_provider: 'LOCAL'
    });

    token = jwt.sign(
      { id: testUser.id, role: testUser.role },
      process.env.JWT_SECRET || 'test_secret',
      { expiresIn: '1h' }
    );

    const category = await Category.create({ name: 'Tees', slug: 'tees' });
    const brand = await Brand.create({ name: 'TestBrand', slug: 'test-brand' });

    outOfStockProduct = await Product.create({
      title: 'Out of Stock Tee',
      slug: 'out-of-stock-tee',
      price: 20.00,
      price_cents: 2000,
      category_id: category.id,
      brand_id: brand.id,
      created_by: testUser.id
    });

    outOfStockVariant = await ProductVariant.create({
      product_id: outOfStockProduct.id,
      sku: 'TEE-OOS-M',
      color: 'Black',
      size: 'M',
      price_cents: 2000,
      stock_quantity: 0, // OUT OF STOCK
      is_active: true
    });
  });

  afterAll(async () => {
    // Cleanup DB
    await CartItems.destroy({ where: {} });
    await Cart.destroy({ where: {} });
    await ProductVariant.destroy({ where: {} });
    await Product.destroy({ where: {} });
    await Brand.destroy({ where: {} });
    await Category.destroy({ where: {} });
    await User.destroy({ where: { email: 'test_checkout@example.com' } });
    await sequelize.close();
  });

  it('should reject checkout if variant is out of stock', async () => {
    const response = await request(app)
      .post('/v1/api/checkout')
      .set('Authorization', `Bearer ${token}`)
      .send({
        payment_method: 'STRIPE',
        email: 'test_checkout@example.com',
        phone: '1234567890',
        shipping_first_name: 'John',
        shipping_last_name: 'Doe',
        shipping_address: '123 Test St',
        shipping_city: 'Test City',
        items: [
          {
            product_id: outOfStockProduct.id,
            variant_id: outOfStockVariant.id,
            quantity: 1
          }
        ]
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toContain('Insufficient stock');
  });
});
