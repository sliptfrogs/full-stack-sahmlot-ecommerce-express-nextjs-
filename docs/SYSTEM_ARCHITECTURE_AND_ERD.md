# 📐 System Architecture & Entity Relationship Diagrams (SA & ERD)

This document provides high-level architectural, sequence, and entity-relationship diagrams for the **Sahmlot E-Commerce Full-Stack Platform**. Use these diagrams to present and demo the project system design.

---

## 🏛️ 1. High-Level System Architecture (SA Diagram)

The application adopts a decoupled **Full-Stack Micro-Layered Architecture** with a Next.js 16 App Router frontend, a RESTful Express 5 API backend, a PostgreSQL 15 relational database, and integrated third-party services (Stripe & Cloudinary).

```mermaid
flowchart TB
    subgraph ClientLayer ["Client & Frontend Layer (Port 3000)"]
        Browser["User Browser / Client"]
        NextApp["Next.js 16 Web App (App Router)"]
        TanStack["TanStack Query v5 (Data Sync & Cache)"]
        Zustand["Zustand (UI State & Drawers)"]
        Contexts["Cart & Wishlist Contexts"]
        
        Browser --> NextApp
        NextApp --> Contexts
        Contexts --> TanStack
        NextApp --> Zustand
    end

    subgraph APILayer ["Backend REST API Layer (Port 3001)"]
        ExpressApp["Express.js App Server"]
        AuthMiddleware["JWT Protect & Role Middleware"]
        Swagger["Swagger UI (/v1/api-docs)"]
        
        subgraph Controllers ["Controllers & Services"]
            AuthCtrl["Auth & User Controller"]
            ProdCtrl["Product & Variant Controller"]
            CartCtrl["Cart Controller"]
            OrderCtrl["Order & Checkout Controller"]
            AdminCtrl["Admin Management Controller"]
        end

        subgraph Webhooks ["Event Handlers"]
            StripeWebhook["Stripe Webhook Handler"]
        end

        ExpressApp --> AuthMiddleware
        ExpressApp --> Swagger
        AuthMiddleware --> Controllers
        ExpressApp --> Webhooks
    end

    subgraph DatabaseLayer ["Data Persistence Layer"]
        Sequelize["Sequelize ORM"]
        Postgres[(PostgreSQL 15 Database)]
        
        Controllers --> Sequelize
        Sequelize --> Postgres
    end

    subgraph ExternalServices ["External Cloud Services"]
        Cloudinary["Cloudinary (CDN Image Storage)"]
        Stripe["Stripe Gateway (Payments & Webhooks)"]
        
        ProdCtrl -.-> Cloudinary
        OrderCtrl -.-> Stripe
        Stripe -.-> StripeWebhook
    end

    TanStack == "REST API (HTTP/JSON)" ==> ExpressApp
```

---

## 🗄️ 2. Entity Relationship Diagram (ERD)

The database schema is structured around a relational e-commerce model managed via **Sequelize ORM**.

```mermaid
erDiagram
    USERS ||--o| USER_PROFILES : "has one"
    USERS ||--o{ CARTS : "owns"
    USERS ||--o{ ORDERS : "places"
    USERS ||--o{ WISHLISTS : "saves"
    USERS ||--o{ REVIEWS : "writes"

    CATEGORIES ||--o{ PRODUCTS : "classifies"
    COLLECTIONS ||--o{ PRODUCTS : "groups"
    BRANDS ||--o{ PRODUCTS : "manufactures"

    PRODUCTS ||--o{ PRODUCT_VARIANTS : "has variants"
    PRODUCTS ||--o{ PRODUCT_IMAGES : "has gallery"
    PRODUCTS ||--o{ REVIEWS : "receives"

    CARTS ||--o{ CART_ITEMS : "contains"
    PRODUCTS ||--o{ CART_ITEMS : "added as"

    ORDERS ||--o{ ORDER_ITEMS : "contains"
    PRODUCTS ||--o{ ORDER_ITEMS : "purchased as"

    USERS ||--o{ WISHLISTS : "saves"
    PRODUCTS ||--o{ WISHLISTS : "bookmarked in"

    USERS {
        int id PK
        string email
        string password_hash
        enum role "CUSTOMER | ADMIN"
        datetime created_at
    }

    USER_PROFILES {
        int id PK
        int user_id FK
        string first_name
        string last_name
        string phone_number
        string avatar_url
    }

    CATEGORIES {
        int id PK
        string name
        string slug
        string description
    }

    COLLECTIONS {
        int id PK
        string collection_name
        string collection_slug
        string tagline
        string image_url
    }

    BRANDS {
        int id PK
        string name
        string logo_url
    }

    PRODUCTS {
        int id PK
        string title
        string slug
        decimal price
        decimal compare_at
        int price_cents
        int category_id FK
        int collection_id FK
        int brand_id FK
        string thumbnail_url
        enum status "DRAFT | ACTIVE | ARCHIVED"
    }

    PRODUCT_VARIANTS {
        int id PK
        int product_id FK
        string sku
        string color
        string color_hex
        string size
        int price_cents
        int stock_quantity
        boolean is_active
    }

    PRODUCT_IMAGES {
        int id PK
        int product_id FK
        string image_url
    }

    CARTS {
        int id PK
        int user_id FK
        enum status "ACTIVE | ABANDONED | COMPLETED"
    }

    CART_ITEMS {
        int id PK
        int cart_id FK
        int product_id FK
        int quantity
        int price_at_time
    }

    ORDERS {
        int id PK
        int user_id FK
        decimal total_amount
        enum status "PENDING | PROCESSING | SHIPPED | DELIVERED | CANCELLED"
        string stripe_session_id
    }

    ORDER_ITEMS {
        int id PK
        int order_id FK
        int product_id FK
        int quantity
        decimal unit_price
    }

    WISHLISTS {
        int id PK
        int user_id FK
        int product_id FK
        datetime created_at
    }

    REVIEWS {
        int id PK
        int user_id FK
        int product_id FK
        int rating
        text comment
    }
```

---

## 🔄 3. Core Component Workflows

### 🛒 A. Add to Cart & Checkout Flow (Sequence Diagram)

```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant NextApp as Next.js Frontend
    participant CartCtx as Cart Context & TanStack Query
    participant Express as Express API (/v1/api)
    participant DB as PostgreSQL DB
    participant Stripe as Stripe Payment Gateway

    Customer->>NextApp: Click "Add to Bag"
    NextApp->>CartCtx: addItem({ productId, qty })
    CartCtx->>Express: POST /v1/api/cart/add { product_id, quantity }
    Express->>DB: Find active Cart & UPSERT CartItem
    DB-->>Express: Cart updated
    Express-->>CartCtx: 200 OK + Updated Cart
    CartCtx-->>NextApp: Update Cart Drawer UI & Toast

    Customer->>NextApp: Click "Checkout"
    NextApp->>Express: POST /v1/api/payment/create-checkout-session
    Express->>Stripe: Create Stripe Checkout Session
    Stripe-->>Express: Returns session URL
    Express-->>NextApp: Redirect URL
    NextApp-->>Customer: Redirect to Stripe Checkout

    Customer->>Stripe: Complete Payment
    Stripe->>Express: POST /api/webhooks/stripe (Payment Succeeded)
    Express->>DB: Create Order, OrderItems & Clear Active Cart
    Express-->>Customer: Redirect to /payment/success
```

---

### 🛡️ B. Administrator Product & Variant Management (Sequence Diagram)

```mermaid
sequenceDiagram
    autonumber
    actor Admin
    participant AdminDashboard as Admin Dashboard (/admin)
    participant Express as Express API (/v1/api)
    participant DB as PostgreSQL DB

    Admin->>AdminDashboard: Fill "Create Product" Modal
    AdminDashboard->>Express: POST /v1/api/product { title, slug, price, category_id, collection_id }
    Express->>DB: INSERT into products
    DB-->>Express: Product created (ID #101)
    Express-->>AdminDashboard: 201 Created + Product Data

    Admin->>AdminDashboard: Open "Post Variant" Modal for Product #101
    AdminDashboard->>Express: POST /v1/api/product-variant { product_id: 101, sku, color, sizes: ["S", "M", "L"] }
    Express->>DB: Bulk INSERT into product_variant_tb
    DB-->>Express: 3 Variants created
    Express-->>AdminDashboard: 200 OK + Success Toast
    AdminDashboard-->>Admin: Catalog updated in real-time
```
