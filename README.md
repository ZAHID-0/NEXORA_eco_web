# NEXORA

NEXORA is a multi-vendor marketplace frontend for discovering independent shops, browsing products, managing a shopping bag, and operating a seller storefront. The repository currently contains the React frontend and demo data; the `backend/` directory is empty and no database or API is connected yet.

## Project status

The application is a frontend prototype. Product and store listings come from local JSON files, while cart, saved-item, favorite, follow, and seller edits are held in React state. Sign-up and checkout display preview messages and do not save accounts, place orders, or process payments. Seller changes are not persisted across page reloads.

## Repository structure

```text
.
├── backend/                         # Reserved for the future API and database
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
│   │   ├── data/                   # Local demo data used instead of an API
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

Within `src/`, files are grouped by feature and contributor area: `manal` covers shopper accounts and checkout UI, `oussama` covers the seller portal, and `zahid` covers marketplace browsing. The corresponding `data/` and `types/` folders hold the prototype data and TypeScript contracts. `backend/` is currently empty; there is no API implementation.

## Pages and routes

Routes are declared in `frontend/src/App.tsx`. These pages describe the current frontend experience; they use local demo data and are not connected to a live API.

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

