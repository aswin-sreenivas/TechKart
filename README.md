# TechKart

TechKart is an electronics e-commerce web app built with React, Vite, Tailwind CSS, and `db.json`.

## Features

**User Side**
- Home page with categories, search, and sorting
- Separate category pages (`/mobiles`, `/laptops`, `/audio`, `/watches`, `/accessories`)
- Product detail page with quantity selector and related items
- Cart with quantity update, coupon (`TECH10` for 10% off up to ₹5,000), and checkout form
- Wishlist with move-to-cart option
- Order history page (`/orders`) with cancel option for pending orders
- Login and Register pages

**Admin Side (`/admin`)**
- Dashboard with basic stats and recent orders
- Manage products (add, edit, delete, search, filter, export CSV)
- Manage orders (update status, view details, export CSV)
- Manage users (change role, block/unblock, delete)

## Folder Structure

```text
├── db.json
├── vite.config.js
├── public/favicon.svg
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── index.css
    ├── context/StoreContext.jsx
    ├── utils/
    │   ├── api.js
    │   └── media.js
    ├── components/
    │   ├── Navbar.jsx
    │   ├── Footer.jsx
    │   ├── ProductCard.jsx
    │   ├── Productview.jsx
    │   ├── SafeImage.jsx
    │   ├── ConfirmDialog.jsx
    │   └── ToastContainer.jsx
    ├── pages/
    │   ├── Home.jsx
    │   ├── Mobile.jsx
    │   ├── Laptop.jsx
    │   ├── Audio.jsx
    │   ├── Watches.jsx
    │   ├── Accessories.jsx
    │   ├── Cart.jsx
    │   ├── Wishlist.jsx
    │   ├── Orders.jsx
    │   ├── Login.jsx
    │   └── Register.jsx
    └── admin/
        ├── components/
        │   ├── Navbar.jsx
        │   └── Sidebar.jsx
        └── Pages/
            ├── Adminroute.jsx
            ├── AdminLayout.jsx
            ├── Dashboard.jsx
            ├── ViewProducts.jsx
            ├── ManageOrders.jsx
            └── ManageUsers.jsx
```

## How to Run

1. Install packages:
   ```bash
   npm install
   ```

2. Start the app:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

By default, `src/utils/api.js` loads data from `db.json` and saves updates in `localStorage` (`techkart_db_v1`).

### Optional: Run with `json-server`
If you want changes saved directly to `db.json`:

1. Terminal 1:
   ```bash
   npm run server
   ```
2. Terminal 2:
   ```bash
   VITE_API_URL=http://localhost:3001 npm run dev
   ```
   (Windows PowerShell: `$env:VITE_API_URL="http://localhost:3001"; npm run dev`)

### Sample Login
Check `db.json` under `users` for the sample user and admin email/password.

### Other Commands
```bash
npm run build
npm run preview
npm run lint
```
