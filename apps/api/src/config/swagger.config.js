import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Sahmlot E-Commerce REST API',
      version: '1.0.0',
      description:
        'Official RESTful OpenAPI 3.0 documentation for Sahmlot E-Commerce platform (Auth, Products, Variants, Cart, Orders, Admin, Categories, Collections, Wishlist, Payments).',
      contact: {
        name: 'Sahmlot Engineering Team',
      },
    },
    servers: [
      {
        url: 'http://localhost:3001/v1/api',
        description: 'Local Express API Server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter JWT access token to authenticate request',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./src/routes/*.js'],
};

export const swaggerSpec = swaggerJsdoc(options);
