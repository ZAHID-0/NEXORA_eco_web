# Nexora

Nexora is a marketplace of independent stores.
- **Shoppers** browse stores, open a store to see its products, add items to their bag and see their orders.
- **Sellers** create their own store, add products and see their statistics and customers.

## Project status

| Part | Folder | Status |
|---|---|---|
| Front end (React + TypeScript + Tailwind CSS) | `frontend/` | In progress. Data comes from JSON files in `frontend/src/data` |
| Back end (Laravel) | `backend/` | Not started yet |

For now, **everyone works only in `frontend/`**.

## Team

| Member | Pages |
|---|---|
| Zahid | Home, Stores, Store, Shop, Product |
| Manal | SignUp, Login, Bag, Orders, Account + layouts + contexts |
| Oussama | Dashboard, Products, AddProduct, StoreSettings, Statistics, Customers |

## Run the front end

You need [Node.js](https://nodejs.org) and [Git](https://git-scm.com) installed.

```
git clone <link of the repository>
cd <repository folder>
cd frontend
npm install
npm run dev
```

Open the link shown in the terminal (usually http://localhost:5173).

`npm install` downloads **all the libraries of the project** (listed in `frontend/package.json`), so you never install them one by one. Run it:
- once after cloning,
- again every time a teammate adds a library (after you pull their work).

## Libraries used

| Library | Used for |
|---|---|
| React + Vite + TypeScript | The app |
| Tailwind CSS | Design and styles |
| react-router-dom | Links between pages (routes) |
| lucide-react | Icons |
| recharts | Charts (seller pages) |

### Adding a new library

1. Make sure your terminal is in the `frontend` folder.
2. Run `npm install <library-name>`.
3. Commit **`package.json` and `package-lock.json`** with your code.
4. Tell the group. They pull, then run `npm install`.

Never upload `node_modules`: it is ignored on purpose.

## Folder structure (inside `frontend/src`)

Each member works only in the folders with his name.

- `pages/` : zahid, manal, oussama (one file per page)
- `components/` : zahid, manal, oussama (small pieces used by the pages)
- `layouts/` : Header, Navbar, Footer, MainLayout, SellerLayout (shared by everyone)
- `contexts/` : manal (login and bag)
- `services/` : zahid, manal, oussama (functions that read the data)
- `data/` : zahid, manal, oussama (fake data in JSON)
- `App.tsx` : links all the pages together (routes)

### Rules

1. Create and edit files only in the folders with **your name**. You may use (import) files from other people's folders.
2. Shared files (`App.tsx`, `index.css`, `package.json`, `layouts/`) are changed only after telling the group.
3. Never work directly on `main`. Always work on your own branch.

## Working with Git and GitHub

### The idea

- `main` is the official version of the project. Nobody works on it directly.
- Each person creates **their own branch** for each page. A branch is your own copy where you can work without disturbing the others.
- When the page is finished, you open a **Pull Request** on GitHub. A teammate checks it, then merges it into `main`.
- Who checks who: Zahid checks Manal, Manal checks Oussama, Oussama checks Zahid.

### The commands and when to use them

| Command | What it does | When to use it |
|---|---|---|
| `git clone <link>` | Downloads the project to your computer | **Once**, the first time |
| `git switch main` | Goes to the main branch | Before creating a new branch |
| `git pull origin main` | Brings the latest work from `main` | **Every time you start working**, and after a teammate's pull request is merged |
| `git switch -c yourname-page` | Creates a new branch and goes to it | **Once per page**, before writing code (example: `zahid-home`) |
| `git switch yourname-page` | Goes back to an existing branch | When you return to your page |
| `git status` | Shows which files you changed | Any time you are unsure |
| `git add .` | Selects all your changes for saving | Before every commit |
| `git commit -m "message"` | Saves your changes on your computer | **Several times per work session**, after something works |
| `git push` | Sends your saved work to GitHub | **At the end of every work session**, it's also your backup |
| `git push -u origin yourname-page` | First push of a new branch | Only the **first** push of a branch |

`pull` means "download from GitHub". `push` means "upload to GitHub".

### Start a new page

```
git switch main
git pull origin main
git switch -c zahid-home
```

### Every work session

```
git switch zahid-home
git pull origin main          (get the latest work of the others)

... write your code ...

git add .
git commit -m "Home: add search bar"
git push                      (first time on this branch: git push -u origin zahid-home)
```

### Page finished: open a Pull Request

1. Check that the project runs with no red errors.
2. Do a last `git add .`, `git commit`, `git push`.
3. On GitHub, click the yellow **Compare & pull request** banner.
4. Check `base: main` and `compare: your-branch`. Fill in the template and click **Create pull request**.
5. The reviewer opens the **Files changed** tab, then clicks **Review changes > Approve**.
6. Click **Merge pull request** (**Squash and merge**), then **Delete branch**.
7. Everyone now runs `git switch main` and `git pull origin main`. If a new library was added, also run `npm install`.

### Good habits

- Merge each page as soon as it is finished. Don't keep three weeks of work and merge everything at the end: that creates conflicts.
- Commit small and often, with a clear message ("Bag: add quantity buttons").
- Always check which branch you are on (`git status`) before committing. The name must be yours, never `main`.

#





nexora-frontend/
├── .github/
│   ├── CODEOWNERS
│   └── pull_request_template.md
├── public/
│   └── favicon.svg
├── src/
│   ├── main.jsx                       app entry
│   ├── App.jsx                        
│   ├── index.css                     
│   ├── assets/                        logo, images (Zahid)
│   │
│   ├── pages/
│   │   ├── client/                    SHOPPER PAGES
│   │   │   ├── zahid/
│   │   │   │   ├── Home.jsx
│   │   │   │   ├── Stores.jsx
│   │   │   │   ├── Store.jsx
│   │   │   │   ├── Shop.jsx
│   │   │   │   └── Product.jsx
│   │   │   └── manal/
│   │   │       ├── Bag.jsx
│   │   │       ├── Orders.jsx
│   │   │       └── Account.jsx
│   │   ├── auth/                      SIGN UP + LOGIN
│   │   │   └── manal/
│   │   │       ├── SignUp.jsx
│   │   │       └── Login.jsx
│   │   └── seller/                    SELLER PAGES
│   │       └── oussama/
│   │           ├── Dashboard.jsx
│   │           ├── Products.jsx
│   │           ├── AddProduct.jsx
│   │           ├── StoreSettings.jsx
│   │           ├── Statistics.jsx
│   │           └── Customers.jsx
│   │
│   ├── components/
│   │   ├── zahid/
│   │   │   ├── common/                Button, Input, Select, Badge, Chip, Modal, ProductCard, StoreCard
│   │   │   ├── home/                  HeroSearch, CategoryChips, MostVisitedStores, FeaturedProducts, SellerCta
│   │   │   ├── stores/                StoresToolbar, StoreGrid
│   │   │   ├── store/                 StoreHeader, StoreTabs, StoreProducts
│   │   │   ├── shop/                  FilterSidebar, SortSelect, ResultsGrid
│   │   │   └── product/               Gallery, ProductInfo, SellerCard, MoreFromStore
│   │   ├── manal/
│   │   │   ├── common/                Header, AnnouncementBar, NavTabs, AccountSidebar
│   │   │   ├── auth/                  RoleChoice, SignUpForm, LoginForm
│   │   │   ├── bag/                   BagGroup, BagItem, OrderSummary, CheckoutModal
│   │   │   ├── orders/                OrderTabs, OrderRow
│   │   │   └── account/               ProfileForm, AddressList, AddressModal, SecurityCard
│   │   └── oussama/
│   │       ├── common/                Table, SegmentedControl, Toggle, Pagination, StatCard, ChartCard
│   │       ├── dashboard/             KpiRow, SalesChart, TopProducts, RecentOrders, SetupChecklist
│   │       ├── products/              ProductsTable, StatusTabs
│   │       ├── add-product/           ProductForm, PhotoUploader, ColorOptions, PricingBox, ProductPreview
│   │       ├── store-settings/        IdentityForm, BrandingForm, LandingOptions, ContactForm, StorePreview
│   │       ├── statistics/            RangeSwitch, RevenueChart, TrafficSources, Funnel, PerformanceTable
│   │       └── customers/             CustomersTable, TopCities
│   │
│   ├── layouts/
|   |   |── oussama/
│   │   ├── manal/                     ClientLayout.jsx, AccountLayout.jsx, AuthLayout.jsx
│   │   └── oussama/                   SellerLayout.jsx
│   │
│   ├── context/
│   │   |── zahid/
│   │   ├── manal/                     ClientLayout.jsx, AccountLayout.jsx, AuthLayout.jsx
│   │   └── oussama/                     AuthContext.jsx, CartContext.jsx
│   │
│   ├── services/                      read/write data (later replaced by the Laravel API)
│   │   ├── zahid/                     storeService.js, productService.js
│   │   ├── manal/                     authService.js
│   │   └── oussama/                   orderService.js, customerService.js
│   │
│   └── data/                          mock data (JSON)
│       ├── zahid/                     stores.json, products.json
│       ├── manal/                     users.json
│       └── oussama/                   orders.json, customers.json
│
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js                     contains the "@" alias → src/
└── README.md