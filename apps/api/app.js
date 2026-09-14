import express from 'express';
import cors from 'cors';
import userRouter from './src/routes/user.route.js';
import { sequelize } from './src/config/SequelizeORM.js';
import './src/models/index.js';
import { errorHandlingMiddleware } from './src/middlewares/errorHandling.middleware.js';
import authRouter from './src/routes/auth.route.js';
import categoryRouter from './src/routes/category.route.js';
import brandRouter from './src/routes/brand.route.js';
import likeRoute from './src/routes/like.route.js';
import productRoute from './src/routes/product.route.js';
import productReviewRouter from './src/routes/review.route.js';
import wishlistRouter from './src/routes/wishlist.route.js';
import favoriteRouter from './src/routes/favorite.route.js';
import orderRoute from './src/routes/order.route.js';
import recentlyViewRoute from './src/routes/recently.view.route.js';
import cartRouter from './src/routes/cart.route.js';
import couponRouter from './src/routes/coupon.route.js';
import colRouter from './src/routes/collection.route.js';
import paymentRouter from './src/routes/payment.route.js';
import addressRouter from './src/routes/address.route.js';
import adminRouter from './src/routes/admin.route.js';
import { handleStripeWebhook } from './src/webhooks/stripe.webhook.js';
import pVariantRouter from './src/routes/product.variant.route.js';
import collabBrandRouter from './src/routes/collab.brand.route.js';
import navigationMenuRouter from './src/routes/navigation.menu.route.js';
import uploadRouter from './src/routes/upload.route.js';
import { seedAdminUser } from './src/config/seedAdmin.js';

import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './src/config/swagger.config.js';

const app = express();

const ROUTE_URL = '/v1/api';

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS', 'PUT'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  }),
);

// Swagger API Documentation UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use(`${ROUTE_URL}-docs`, swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/*
 * IMPORTANT:
 * Stripe webhook MUST be registered before app.use(express.json()).
 * Stripe requires the raw request body to verify the webhook signature.
 */
app.post(
  '/api/webhooks/stripe',
  express.raw({ type: 'application/json' }),
  handleStripeWebhook,
);

app.use(express.json());

app.use('/uploads', express.static('public/uploads'));

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Auth
app.use(`${ROUTE_URL}/auth`, authRouter);

// User
app.use(`${ROUTE_URL}/user`, userRouter);

// Address
app.use(`${ROUTE_URL}/address`, addressRouter);

// Admin
app.use(`${ROUTE_URL}/admin`, adminRouter);

// Products
app.use(`${ROUTE_URL}/category`, categoryRouter);
app.use(`${ROUTE_URL}/collection`, colRouter);
app.use(`${ROUTE_URL}/brand`, brandRouter);
app.use(`${ROUTE_URL}/collab-brands`, collabBrandRouter);
app.use(`${ROUTE_URL}/navigation-menu`, navigationMenuRouter);
app.use(`${ROUTE_URL}/product`, productRoute);
app.use(`${ROUTE_URL}/product-variant`, pVariantRouter);
app.use(`${ROUTE_URL}/upload`, uploadRouter);

// Social
app.use(`${ROUTE_URL}/like`, likeRoute);
app.use(`${ROUTE_URL}/review`, productReviewRouter);
app.use(`${ROUTE_URL}/wishlist`, wishlistRouter);
app.use(`${ROUTE_URL}/favorite`, favoriteRouter);
app.use(`${ROUTE_URL}/recently-viewed`, recentlyViewRoute);

// Commerce
app.use(`${ROUTE_URL}/cart`, cartRouter);
app.use(`${ROUTE_URL}/coupon`, couponRouter);
app.use(`${ROUTE_URL}/orders`, orderRoute);
app.use(`${ROUTE_URL}/payment`, paymentRouter);

/*
|--------------------------------------------------------------------------
| Health Check
|--------------------------------------------------------------------------
*/
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

/**
 * Error middleware should always be LAST
 */
app.use(errorHandlingMiddleware);

const PORT = process.env.PORT || 3001;

async function start() {
  try {
    await sequelize.authenticate();
    console.log('✅ DB connected');

    // Development: set alter:true to apply model changes without data loss
    // NEVER use force:true unless you want to wipe all data
    await sequelize.sync({
      alter: process.env.NODE_ENV === 'development',
      // force: false,
    });

    console.log('✅ Models synced');

    // Auto-seed default Admin account on startup if not present
    await seedAdminUser();

    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 App running on http://localhost:${PORT}`);
      console.log(`📋 API base: http://localhost:${PORT}/v1/api`);
      console.log(
        `💳 Stripe webhook: http://localhost:${PORT}/api/webhooks/stripe`,
      );
    });

    server.on('error', (error) => {
      console.error('❌ Server error:', error);
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      console.log('\n⏹️  Stopping server...');

      await sequelize.close();

      server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
      });
    });

    process.on('SIGTERM', async () => {
      console.log('\n⏹️  SIGTERM received. Stopping server...');

      await sequelize.close();

      server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
      });
    });
  } catch (error) {
    console.error('❌ Failed to start app:', error);
    process.exit(1);
  }
}

start();

export default app;
