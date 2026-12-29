# NEXORA

NEXORA is a multi-vendor marketplace with a React frontend and a Laravel backend backed by MySQL. The backend source of truth is in `backend/`; it contains the API, schema migrations, and seeders.

## Database data for a fresh clone

Git contains the database structure and reproducible seed data, not the live contents of a developer's MySQL database. Each collaborator must configure their own local database and seed it after cloning.

From the repository root, configure the MySQL settings in `backend/.env` (copy `backend/.env.example` first if needed), create the named database, then run:

```powershell
cd backend
composer install
php artisan key:generate
php artisan migrate --seed
```

The default seeder creates the reference categories and sample marketplace data. It is intended for a local development database; review it before running against a shared or production database. If the schema is already migrated and only categories are missing, run:

```powershell
php artisan db:seed --class=CategorySeeder
```

`CategorySeeder` only inserts missing reference categories; it does not delete database records. Real accounts, orders, and other private records from one developer's local database are not transferred by `git pull`; use a separately secured, appropriately sanitized database export if those exact records must be shared. Do not commit `.env` files or private database dumps.

## Initial database proposal (historical)

> This section records an early conceptual proposal and is not the current database schema. For the implemented schema and behavior, use the migrations and seeders in `backend/database/`.

The design covers accounts and addresses, stores and inventory, shopper lists, orders, and payment records. Each order belongs to one store, matching the seller-specific order data used by the frontend. A multi-store checkout can therefore create one order per store.

### MCD — conceptual data model

The diagram shows entities and their relationships. `||` means exactly one, `o|` means zero or one, `o{` means zero or many, and `|{` means one or many.

```mermaid
erDiagram
    USERS {
        uuid id PK
    }
    ADDRESSES {
        uuid id PK
        uuid user_id FK
    }
    CATEGORIES {
        uuid id PK
    }
    STORES {
        uuid id PK
        uuid owner_id FK
        uuid category_id FK
    }
    PRODUCTS {
        uuid id PK
        uuid store_id FK
        uuid category_id FK
    }
    PRODUCT_VARIANTS {
        uuid id PK
        uuid product_id FK
    }
    CARTS {
        uuid id PK
        uuid user_id FK
    }
    CART_ITEMS {
        uuid id PK
        uuid cart_id FK
        uuid variant_id FK
    }
    SAVED_ITEMS {
        uuid user_id PK, FK
        uuid variant_id PK, FK
    }
    FAVORITES {
        uuid user_id PK, FK
        uuid product_id PK, FK
    }
    STORE_FOLLOWS {
        uuid user_id PK, FK
        uuid store_id PK, FK
    }
    ORDERS {
        uuid id PK
        uuid user_id FK
        uuid store_id FK
        uuid address_id FK
    }
    ORDER_ITEMS {
        uuid id PK
        uuid order_id FK
        uuid variant_id FK
    }
    PAYMENTS {
        uuid id PK
        uuid order_id FK
    }

    USERS ||--o{ ADDRESSES : saves
    USERS ||--o{ STORES : owns
    CATEGORIES ||--o{ STORES : classifies
    CATEGORIES ||--o{ PRODUCTS : classifies
    STORES ||--o{ PRODUCTS : lists
    PRODUCTS ||--|{ PRODUCT_VARIANTS : offers
    USERS ||--o| CARTS : has
    CARTS ||--o{ CART_ITEMS : contains
    PRODUCT_VARIANTS ||--o{ CART_ITEMS : selected
    USERS ||--o{ SAVED_ITEMS : saves
    PRODUCT_VARIANTS ||--o{ SAVED_ITEMS : saved
    USERS ||--o{ FAVORITES : marks
    PRODUCTS ||--o{ FAVORITES : favorited
    USERS ||--o{ STORE_FOLLOWS : follows
    STORES ||--o{ STORE_FOLLOWS : followed
    USERS o|--o{ ORDERS : places
    STORES ||--o{ ORDERS : receives
    ADDRESSES o|--o{ ORDERS : used_for
    ORDERS ||--|{ ORDER_ITEMS : contains
    PRODUCT_VARIANTS ||--o{ ORDER_ITEMS : purchased
    ORDERS ||--o{ PAYMENTS : paid_by
```

### Tables and columns

`PK` = primary key, `FK` = foreign key, `UNIQUE` = unique constraint, and `NULL` = optional. Use `DECIMAL(12,2)` for money rather than floating-point types. All IDs are UUIDs in this reference design.

#### Accounts and identity

| Table | Columns |
| --- | --- |
| **`users`** | `id UUID PK`, `name VARCHAR`, `email VARCHAR UNIQUE`, `password_hash VARCHAR`, `phone VARCHAR NULL`, `avatar_url TEXT NULL`, `role ENUM('shopper','seller')`, `is_active BOOLEAN`, `created_at TIMESTAMP`, `updated_at TIMESTAMP` |
| **`addresses`** | `id UUID PK`, `user_id UUID FK → users.id`, `label VARCHAR`, `street VARCHAR`, `city VARCHAR`, `postal_code VARCHAR`, `country VARCHAR`, `is_default BOOLEAN`, `created_at TIMESTAMP`, `updated_at TIMESTAMP` |

#### Marketplace and inventory

| Table | Columns |
| --- | --- |
| **`categories`** | `id UUID PK`, `name VARCHAR`, `slug VARCHAR UNIQUE`, `category_type ENUM('product','store','both')`, `created_at TIMESTAMP` |
| **`stores`** | `id UUID PK`, `owner_id UUID FK → users.id`, `category_id UUID FK → categories.id`, `name VARCHAR`, `slug VARCHAR UNIQUE`, `city VARCHAR`, `description TEXT`, `logo_url TEXT NULL`, `banner_url TEXT NULL`, `theme_color VARCHAR NULL`, `shipping_policy TEXT NULL`, `return_policy TEXT NULL`, `contact_email VARCHAR NULL`, `contact_phone VARCHAR NULL`, `free_shipping_threshold DECIMAL(12,2) NULL`, `visit_count INTEGER`, `created_at TIMESTAMP`, `updated_at TIMESTAMP` |
| **`products`** | `id UUID PK`, `store_id UUID FK → stores.id`, `category_id UUID FK → categories.id`, `name VARCHAR`, `description TEXT`, `price DECIMAL(12,2)`, `old_price DECIMAL(12,2) NULL`, `image_url TEXT NULL`, `label VARCHAR NULL`, `status ENUM('active','draft')`, `created_at TIMESTAMP`, `updated_at TIMESTAMP` |
| **`product_variants`** | `id UUID PK`, `product_id UUID FK → products.id`, `sku VARCHAR UNIQUE NULL`, `option_name VARCHAR NULL`, `option_value VARCHAR NULL`, `stock INTEGER`, `created_at TIMESTAMP`, `updated_at TIMESTAMP` |

Represent product options (such as color) as variants; products without options can have one default variant. Inventory is recorded per variant, and the product's total stock is the sum of its variants' stock.

#### Shopper lists

| Table | Columns |
| --- | --- |
| **`carts`** | `id UUID PK`, `user_id UUID FK → users.id UNIQUE`, `created_at TIMESTAMP`, `updated_at TIMESTAMP` |
| **`cart_items`** | `id UUID PK`, `cart_id UUID FK → carts.id`, `variant_id UUID FK → product_variants.id`, `quantity INTEGER`, `added_at TIMESTAMP`; add `UNIQUE(cart_id, variant_id)` |
| **`saved_items`** | `user_id UUID PK, FK → users.id`, `variant_id UUID PK, FK → product_variants.id`, `saved_at TIMESTAMP` |
| **`favorites`** | `user_id UUID PK, FK → users.id`, `product_id UUID PK, FK → products.id`, `created_at TIMESTAMP` |
| **`store_follows`** | `user_id UUID PK, FK → users.id`, `store_id UUID PK, FK → stores.id`, `created_at TIMESTAMP` |

#### Orders and payments

| Table | Columns |
| --- | --- |
| **`orders`** | `id UUID PK`, `order_number VARCHAR UNIQUE`, `user_id UUID FK → users.id NULL` (allows guest orders), `store_id UUID FK → stores.id`, `address_id UUID FK → addresses.id NULL`, `customer_email VARCHAR NULL`, `shipping_name VARCHAR`, `shipping_phone VARCHAR NULL`, `shipping_street VARCHAR`, `shipping_city VARCHAR`, `shipping_postal_code VARCHAR`, `shipping_country VARCHAR`, `status ENUM('processing','in_transit','delivered','cancelled')`, `subtotal DECIMAL(12,2)`, `shipping_fee DECIMAL(12,2)`, `total DECIMAL(12,2)`, `currency CHAR(3)`, `carrier VARCHAR NULL`, `tracking_number VARCHAR NULL`, `placed_at TIMESTAMP`, `updated_at TIMESTAMP` |
| **`order_items`** | `id UUID PK`, `order_id UUID FK → orders.id`, `variant_id UUID FK → product_variants.id`, `product_name_snapshot VARCHAR`, `variant_snapshot VARCHAR NULL`, `quantity INTEGER`, `unit_price DECIMAL(12,2)`, `line_total DECIMAL(12,2)` |
| **`payments`** | `id UUID PK`, `order_id UUID FK → orders.id`, `provider VARCHAR`, `provider_reference VARCHAR UNIQUE NULL`, `amount DECIMAL(12,2)`, `currency CHAR(3)`, `status ENUM('pending','authorized','paid','failed','refunded')`, `paid_at TIMESTAMP NULL`, `created_at TIMESTAMP`, `updated_at TIMESTAMP` |

Order shipping columns are snapshots so an order retains its delivery details if a saved address later changes. The optional customer email also lets sellers contact guest customers. Order-item name, variant, and price columns are snapshots so order history does not change when a product is edited. Keep or soft-delete variants referenced by past orders so their foreign keys remain valid. Store only payment-provider references and statuses here; never store raw card numbers or security codes.

### Data represented by relationships or queries

- **Seller customers** are shoppers with orders for a seller's store; **followers** come from `store_follows`. These are query results, not a separate `customers` table.
- **Follower totals** come from `store_follows`; order totals and revenue come from `orders` and `order_items`. Dashboard summaries do not need duplicate `stats` tables.
- The frontend currently shows demo seller statistics. Persisting traffic sources, conversion funnels, or visitor-level analytics would require a separately scoped analytics design.
- `payments` is included for a future checkout integration; the current frontend does not process payments.
- Never store a user's plaintext password; `password_hash` must contain a password hash produced by the backend's chosen password-hashing library.
- Add database checks for positive quantities and non-negative stock/prices, and enforce at most one default address per user.

## Repository structure

```text
.
├── backend/                         # Laravel API, migrations, and seeders
├── frontend/
│   ├── public/                      # Static files served from the site root
│   │   ├── images/
│   │   │   ├── products/            # Product photography
│   │   │   └── stores/              # Store logos and banners
│   │   ├── favicon.svg
│   │   ├── icon-192.png
│   │   ├── apple-touch-icon.png
│   │   └── og-image.jpg
│   ├── src/
│   │   ├── assets/
│   │   │   ├── backgrounds/         # Hero, auth, section, and seller backgrounds
│   │   │   ├── illustrations/       # Empty and no-results states
│   │   │   ├── logo/                # NEXORA logo variants
│   │   │   └── placeholders/        # Avatar, product, and store image fallbacks
│   │   ├── components/
│   │   │   ├── manal/
│   │   │   │   ├── account/        # AddressList, AddressModal, ProfileForm, SecurityCard
│   │   │   │   ├── auth/           # LoginForm, SignUpForm, RoleChoice
│   │   │   │   ├── bag/            # BagGroup, BagItem, CheckoutModal, OrderSummary
│   │   │   │   ├── common/         # Shopper headers, navigation, and account sidebar
│   │   │   │   └── orders/         # OrderTabs and OrderRow
│   │   │   ├── oussama/            # SellerLayout, SellerPortal, StatCard, seller.css
│   │   │   └── zahid/
│   │   │       ├── common/         # Marketplace shell, grids, category filters, pagination
│   │   │       ├── products/       # ProductCard
│   │   │       └── stores/         # StoreCard and StoreLayout
│   │   ├── contexts/
│   │   │   ├── manal/              # Reserved for shopper/account context
│   │   │   ├── oussama/            # SellerContext and sellerStore
│   │   │   └── zahid/              # MarketplaceProvider, context, and hook
│   │   ├── data/                   # Demo and presentation data
│   │   │   ├── manal/users.json
│   │   │   ├── oussama/            # costumors.json, orders.json, stats.json
│   │   │   └── zahid/              # catalog.ts, products.json, stores.json
│   │   ├── layouts/
│   │   │   ├── manal/              # AccountLayout, AuthLayout, ClientLayout
│   │   │   ├── ClientHeader.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── SellerHeader.tsx
│   │   ├── pages/
│   │   │   ├── auth/manal/         # Login and SignUp
│   │   │   ├── client/
│   │   │   │   ├── manal/          # Account, Bag, Orders
│   │   │   │   └── zahid/          # Home, Shop, Stores, Store, Product
│   │   │   └── seller/oussama/     # Dashboard, Products, AddProduct, Statistics,
│   │   │                            # Custumers, StoreSetings
│   │   ├── types/                  # manal.ts, oussama.ts, zahid.ts
│   │   ├── App.tsx                 # Routes and application context providers
│   │   ├── App.css                 # App-level styles
│   │   ├── index.css               # Global styles
│   │   └── main.tsx                # React entry point
│   ├── package.json                # Scripts and dependencies
│   ├── package-lock.json           # Locked npm dependency versions
│   ├── vite.config.ts              # Vite configuration
│   ├── tsconfig*.json               # TypeScript configuration
│   ├── eslint.config.js             # ESLint configuration
│   └── README.md                   # Original frontend template notes
├── .gitignore
└── README.md
```

Within `src/`, files are grouped by feature and contributor area: `manal` covers shopper accounts and checkout UI, `oussama` covers the seller portal, and `zahid` covers marketplace browsing. The corresponding `data/` and `types/` folders hold sample data and TypeScript contracts. The `backend/` directory contains the implemented API and database setup.

## Pages and routes

Routes are declared in `frontend/src/App.tsx`. The frontend uses the backend API for persisted marketplace and account workflows; local demo data remains available in preview experiences.

### Marketplace

| Route | Page | Description |
| --- | --- | --- |
| `/` | [Home.tsx](frontend/src/pages/client/zahid/Home.tsx) | Landing page with product/store search, category shortcuts, most-visited stores, featured products, and a seller call to action. |
| `/shop` | [Shop.tsx](frontend/src/pages/client/zahid/Shop.tsx) | Product catalog with category, price, store, and stock filters; sorting and pagination. Search/category can be passed as URL query parameters. |
| `/stores` | [Stores.tsx](frontend/src/pages/client/zahid/Stores.tsx) | Store directory with name/city search, category filtering, and sorting by visits, followers, or name. |
| `/store/:storeId` | [Store.tsx](frontend/src/pages/client/zahid/Store.tsx) | Storefront with Products, About, and Shipping tabs; product category filters and pagination. `/store` opens the first sample store. |
| `/product/:productId` | [Product.tsx](frontend/src/pages/client/zahid/Product.tsx) | Product details, color and quantity selection, stock display, favorite and add-to-bag actions, store link, and related products. `/product` opens the first sample product. |

### Shopper account and checkout

| Route | Page | Description |
| --- | --- | --- |
| `/account` | [Account.tsx](frontend/src/pages/client/manal/Account.tsx) | Displays the sample shopper profile, saved addresses, and account-security preview. Profile details are read-only. |
| `/orders` | [Orders.tsx](frontend/src/pages/client/manal/Orders.tsx) | Displays sample orders with status filters and search. `/account/orders` is an alias for this page. |
| `/bag` | [Bag.tsx](frontend/src/pages/client/manal/Bag.tsx) | Groups bag items by store, supports quantity updates and removal, “save for later,” and an order summary. Checkout is a visual preview and does not place an order. |

### Authentication

| Route | Page | Description |
| --- | --- | --- |
| `/login` | [Login.tsx](frontend/src/pages/auth/manal/Login.tsx) | Login form and sample-account entry point; no credentials are checked. |
| `/signup` | [SignUp.tsx](frontend/src/pages/auth/manal/SignUp.tsx) | Registration form with shopper/seller role selection. Submission only displays a preview message; `?role=seller` preselects the seller option. |

### Seller portal

| Route | Page | Description |
| --- | --- | --- |
| `/seller` | [Dashboard.tsx](frontend/src/pages/seller/oussama/Dashboard.tsx) | Demo KPI cards, revenue chart, setup checklist, recent orders, and top products. Order status controls update only preview state. |
| `/seller/products` | [Products.tsx](frontend/src/pages/seller/oussama/Products.tsx) | Product inventory with search, category/status/stock filters, sorting, pagination, and edit, delete, or visibility actions. |
| `/seller/add-product` | [AddProduct.tsx](frontend/src/pages/seller/oussama/AddProduct.tsx) | Product form for name, category, description, pricing, stock, colors, image, badge, and active/draft status, with a product-card preview. |
| `/seller/statistics` | [Statistics.tsx](frontend/src/pages/seller/oussama/Statistics.tsx) | Demo revenue, traffic-source, conversion-funnel, and product-performance charts and tables. |
| `/seller/customers` | [Custumers.tsx](frontend/src/pages/seller/oussama/Custumers.tsx) | Demo audience directory with search and city/type filters, customer order history, and top-city statistics. |
| `/seller/settings` | [StoreSetings.tsx](frontend/src/pages/seller/oussama/StoreSetings.tsx) | Store identity, branding, location, shipping, returns, and contact form with a storefront preview. Changes are temporary. |
| `/seller/portal` | [SellerPortal.tsx](frontend/src/components/oussama/SellerPortal.tsx) | Wrapper that displays seller pages through the seller context; the routes above are the standard direct routes. |

Unknown routes currently return to the home page.

## Run the frontend

Requirements: Node.js and npm.

```bash
cd frontend
npm install
npm run dev
```

