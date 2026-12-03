# NEXORA

NEXORA is a multi-vendor marketplace frontend for discovering independent shops, browsing products, managing a shopping bag, and operating a seller storefront. The repository currently contains the React frontend and demo data; the `backend/` directory is empty and no database or API is connected yet.

## Project status

The application is a frontend prototype. Product and store listings come from local JSON files, while cart, saved-item, favorite, follow, and seller edits are held in React state. Sign-up and checkout display preview messages and do not save accounts, place orders, or process payments. Seller changes are not persisted across page reloads.

## Project structure

```text
.
├── backend/                  # Reserved for the future API and database integration
├── frontend/
│   ├── public/               # Static icons, product images, and store images
│   └── src/
│       ├── assets/           # Backgrounds, logos, placeholders, and illustrations
│       ├── components/
│       │   ├── manal/        # Account, authentication, bag, and order UI
│       │   ├── oussama/      # Seller portal and seller dashboard UI
│       │   └── zahid/        # Marketplace product and store UI
│       ├── contexts/         # In-memory marketplace and seller state
│       ├── data/             # Demo users, products, stores, orders, and statistics
│       ├── layouts/          # Shared client, seller, account, and auth layouts
│       ├── pages/            # Route-level client, auth, and seller pages
│       ├── types/            # TypeScript data and component interfaces
│       ├── App.tsx           # Application routes and context providers
│       └── main.tsx          # React entry point
├── .gitignore
└── README.md
```

### Main frontend routes

- **Marketplace:** `/`, `/shop`, `/stores`, `/store/:storeId`, `/product/:productId`
- **Shopper:** `/account`, `/orders`, `/bag`
- **Authentication preview:** `/login`, `/signup`
- **Seller portal:** `/seller`, `/seller/products`, `/seller/add-product`, `/seller/statistics`, `/seller/customers`, `/seller/settings`

Unknown routes currently return to the home page.

## Run the frontend

Requirements: Node.js and npm.

```bash
cd frontend
npm install
npm run dev
```

