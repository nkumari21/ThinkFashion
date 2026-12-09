# ThinkFashion – MERN E-commerce

ThinkFashion is a full-stack clothing store built on the MERN stack. Shoppers can browse Men, Women and Kids collections, search and filter products, save a wishlist, manage a cart, pay with Razorpay and leave reviews. Admins get a dashboard for products, orders, payments, users and comments.

**Live demo:** https://thinkfashion.vercel.app · **API:** https://thinkfashion-api.vercel.app

| Account  | Email                    | Password   |
|----------|--------------------------|------------|
| Admin    | `thinkfashion@gmail.com` | `abc123`   |
| Customer | `demo@thinkfashion.in`   | `Demo@123` |

Payments run in test mode: no real money is charged.

The repository has two apps:

- `api/` – REST API built with Express and Mongoose
- `client/` – single-page app built with Vite, React, Redux Toolkit and Tailwind CSS

You can run it locally with zero configuration. If `MONGODB_URI` is not set, the API starts an embedded MongoDB (mongodb-memory-server, data kept in `api/.data`) and seeds an admin account and sample products. Razorpay, Cloudinary and Firebase keys are optional; without them the related features are disabled and the rest of the app keeps working.

---

## Features

### Shoppers

- Register and log in with email and password (JWT), or with Google through Firebase
- Browse Men, Women and Kids categories and subcategories, plus new arrivals
- Search and filter products
- Product detail pages with comments and likes
- Cart, available after login
- Razorpay checkout (with a test-mode fallback), order confirmation page and order history
- Wishlist and recently viewed products
- Profile management: update details, avatar and password
- Order history with delivery status
- Light and dark mode, responsive layout

### Admins

- Separate admin login
- Dashboard totals for users, products and comments, plus recent users
- Add, edit and delete products, with image upload
- View and delete users
- View and delete any comment
- View all orders and payment records, and update delivery status

---

## Tech Stack

| Layer          | Technology                                                     |
|----------------|----------------------------------------------------------------|
| Frontend       | React 18, Vite, React Router                                    |
| UI             | Tailwind CSS, Flowbite React, React Icons                       |
| State          | Redux Toolkit, redux-persist                                    |
| Backend        | Node.js, Express                                                |
| Database       | MongoDB with Mongoose (mongodb-memory-server for local dev)     |
| Authentication | JWT access and refresh tokens, bcrypt, Firebase Google sign-in  |
| Payments       | Razorpay (orders + signature verification)                      |
| File uploads   | Multer, Cloudinary (falls back to local disk)                   |
| Deployment     | Vercel (client and serverless API), MongoDB Atlas               |

---

## Project Structure

```
ThinkFashion/
├── package.json            # Root convenience scripts (install:all, dev)
├── api/                    # Express + Mongoose backend
│   ├── index.js            # Entry point: connect DB, seed, start server
│   ├── .env.example
│   ├── public/temp/        # Local image uploads when Cloudinary is not configured
│   └── src/
│       ├── app.js          # Express app, CORS, route mounting
│       ├── config/         # Environment config with dev defaults
│       ├── controllers/    # user, product, order, comment
│       ├── db/             # MongoDB / embedded MongoDB connection
│       ├── middleware/     # JWT auth, multer
│       ├── models/         # User, Product, Category, Order, Comment
│       ├── routes/         # REST routes (see API summary below)
│       ├── seed/           # Admin user and sample products
│       └── utils/
└── client/                 # Vite + React frontend
    ├── .env.example
    ├── vite.config.js      # Dev proxy: /api -> http://localhost:8000
    └── src/
        ├── components/     # header, footer, home, card, comment, admin
        ├── pages/          # storefront pages and pages/admin
        ├── redux/          # store, user, cart and theme slices
        ├── utils/api.js    # API base URL and fetch helpers
        └── firebase.js
```

---

## Quick Start

Requires Node.js 20.19 or later (needed by mongodb-memory-server).

```bash
git clone <repo-url> ThinkFashion && cd ThinkFashion
npm run install:all   # installs root, api and client dependencies
npm run dev           # starts the API on :8000 and the client on :5173
```

Open http://localhost:5173. No `.env` files are needed for local development. To customise settings, copy the example files:

```bash
cp api/.env.example api/.env
cp client/.env.example client/.env
```

You can also run each app on its own with `npm run dev:api` or `npm run dev:client`, or with `npm run dev` inside `api/` or `client/`.

The first time you start without `MONGODB_URI`, mongodb-memory-server downloads a MongoDB binary, so the first start takes longer. Delete `api/.data` to reset the local database; it is re-seeded on the next start.

---

## Environment Variables

### API (`api/.env`)

| Variable                 | Default                  | Description |
|--------------------------|--------------------------|-------------|
| `NODE_ENV`               | `development`            | Set to `production` on the server. In production `MONGODB_URI`, `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET` are required. |
| `PORT`                   | `8000`                   | Port the API listens on. |
| `MONGODB_URI`            | unset                    | MongoDB connection string, such as Atlas. If unset, an embedded MongoDB is started with data in `api/.data`. |
| `CORS_ORIGIN`            | `http://localhost:5173`  | Comma-separated list of allowed browser origins. |
| `CLIENT_URL`             | `http://localhost:5173`  | Public URL of the frontend. |
| `ACCESS_TOKEN_SECRET`    | dev value                | Secret used to sign access tokens. |
| `ACCESS_TOKEN_EXPIRY`    | `1d`                     | Access token lifetime. |
| `REFRESH_TOKEN_SECRET`   | dev value                | Secret used to sign refresh tokens. |
| `REFRESH_TOKEN_EXPIRY`   | `10d`                    | Refresh token lifetime. |
| `RAZORPAY_KEY_ID`        | unset                    | Razorpay key id (test or live). If either Razorpay key is unset, checkout runs in demo mode. |
| `RAZORPAY_KEY_SECRET`    | unset                    | Razorpay key secret, used to create orders and verify payment signatures. |
| `ALLOW_DEMO_PAYMENTS`    | `false`                  | Allows demo checkout when `NODE_ENV=production` and Razorpay keys are unset. Useful for a public demo. |
| `CLOUDINARY_CLOUD_NAME`  | unset                    | Cloudinary cloud name. If any Cloudinary key is unset, images are stored in `public/temp` and served by the API. |
| `CLOUDINARY_API_KEY`     | unset                    | Cloudinary API key. |
| `CLOUDINARY_API_SECRET`  | unset                    | Cloudinary API secret. |
| `FIREBASE_PROJECT_ID`    | unset                    | Firebase project used to verify Google sign-in tokens. If unset, `/api/users/google` returns 503. |
| `SEED_ON_START`          | `true`                   | Seeds the admin user and sample products into an empty database. Set to `false` to skip. |

### Client (`client/.env`)

| Variable                              | Description |
|---------------------------------------|-------------|
| `VITE_API_URL`                        | API base URL for production builds, for example `https://your-api.vercel.app`. Leave empty in development so requests go through the Vite proxy (`/api` to `http://localhost:8000`). |
| `VITE_FIREBASE_API_KEY`               | Firebase web API key. If empty, the Google sign-in button is hidden. |
| `VITE_FIREBASE_AUTH_DOMAIN`           | Firebase auth domain. |
| `VITE_FIREBASE_PROJECT_ID`            | Firebase project ID. Use the same value as the API's `FIREBASE_PROJECT_ID`. |
| `VITE_FIREBASE_STORAGE_BUCKET`        | Firebase storage bucket. |
| `VITE_FIREBASE_MESSAGING_SENDER_ID`   | Firebase messaging sender ID. |
| `VITE_FIREBASE_APP_ID`                | Firebase app ID. |
| `VITE_FIREBASE_MEASUREMENT_ID`        | Firebase Analytics measurement ID (optional). |

---

## Admin Credentials

The seed creates this admin account automatically when the database is empty:

```
Email:    thinkfashion@gmail.com
Password: abc123
```

Log in at `/admin/login`. Change the password, or set `SEED_ON_START=false` and create your own admin, before any public deployment.

---

## API Summary

All routes are prefixed with `/api`. Protected routes need a valid access token, sent as a cookie or an `Authorization: Bearer <token>` header. Admin-only actions are also checked against the user's role.

### Users – `/api/users`

| Method | Path                       | Auth  | Description |
|--------|----------------------------|-------|-------------|
| POST   | `/register`                | –     | Create an account |
| POST   | `/login`                   | –     | Log in with email and password |
| POST   | `/google`                  | –     | Log in with a Firebase Google ID token |
| POST   | `/logout`                  | User  | Log out |
| POST   | `/refresh-token`           | –     | Issue a new access token |
| GET    | `/getUserById/:userId`     | –     | Public user info |
| POST   | `/change-password`         | User  | Change password |
| PATCH  | `/update-account`          | User  | Update profile details |
| PATCH  | `/avatar`                  | User  | Upload avatar (multipart `avatar`) |
| GET    | `/getUsers`                | Admin | List users with totals |
| DELETE | `/deleteUser/:userId`      | Admin | Delete a user |

### Products – `/api/product`

| Method | Path                            | Auth  | Description |
|--------|---------------------------------|-------|-------------|
| GET    | `/all`                          | –     | List products with pagination and filters |
| GET    | `/search`                       | –     | Search products |
| GET    | `/category/:selectedCategory`   | –     | Products by category type (Men, Women, Kids) |
| GET    | `/:productId`                   | –     | Product details |
| GET    | `/count`                        | Admin | Product counts by category |
| POST   | `/addProduct`                   | Admin | Create a product (multipart `productImage`) |
| PATCH  | `/update/:productId`            | Admin | Update a product (multipart `productImage`) |
| DELETE | `/delete/:productId`            | Admin | Delete a product |

### Comments – `/api/comment`

| Method | Path                              | Auth  | Description |
|--------|-----------------------------------|-------|-------------|
| GET    | `/getProductComment/:productId`   | –     | Comments for a product |
| POST   | `/addComment/:productId`          | User  | Add a comment |
| PUT    | `/likeComment/:commentId`         | User  | Like or unlike a comment |
| PATCH  | `/editComment/:commentId`         | Owner or admin | Edit a comment |
| DELETE | `/deleteComment/:commentId`       | Owner or admin | Delete a comment |
| GET    | `/getAllComment`                  | Admin | List all comments |

### Orders – `/api/order`

| Method | Path                         | Auth  | Description |
|--------|------------------------------|-------|-------------|
| GET    | `/my`                        | User  | The current user's orders |
| GET    | `/getclientOrders`           | User  | Same as `/my` |
| GET    | `/getAllOrders`              | Admin | All orders |
| PATCH  | `/updateDelivery/:orderId`   | Admin | Update delivery status (`pending`, `shipped`, `delivered`, `cancelled`) |
| DELETE | `/deleteOrder/:orderId`      | Admin | Delete an order |

### Payments – `/api/payment`

| Method | Path             | Auth | Description |
|--------|------------------|------|-------------|
| POST   | `/create-order`  | User | Prices the cart on the server (subtotal, shipping, 10% tax) and creates a Razorpay order, or a demo order when keys are not set |
| POST   | `/verify`        | User | Verifies the payment signature, reserves stock and creates the order |

---

## Deployment

The live demo runs entirely on free tiers: MongoDB Atlas (M0, Mumbai) for the database and Vercel for both apps.

### Database: MongoDB Atlas

1. Create an M0 cluster and a database user on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under Network Access, allow `0.0.0.0/0`: Vercel functions do not have fixed outbound IPs.
3. Copy the connection string into `MONGODB_URI`. The admin user and sample products are seeded on the first request.

### API: Vercel serverless

The `api/` folder is ready for Vercel: `api/api/index.js` wraps the Express app as a function and `api/vercel.json` routes every path to it (region `bom1`, Node 22).

1. Import the repository on [Vercel](https://vercel.com/) with root directory `api`.
2. Set `NODE_ENV=production`, `MONGODB_URI`, `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET`, `CORS_ORIGIN` and `CLIENT_URL` (your frontend URL), `FIREBASE_PROJECT_ID`, and either the Razorpay keys or `ALLOW_DEMO_PAYMENTS=true`. Set `MONGOMS_DISABLE_POSTINSTALL=1` so the build skips the embedded MongoDB download.
3. The serverless filesystem is read-only, so set the Cloudinary keys to keep uploaded images. Without them, uploads are stored in the database as data URLs.

### Client: Vercel

1. Import the repository again with root directory `client` and the Vite preset.
2. Set the `VITE_FIREBASE_*` variables. `client/vercel.json` proxies `/api/*` and `/temp/*` to the API project, so the browser talks to one origin and `VITE_API_URL` can stay empty. Change the destination URL there if your API lives elsewhere.
3. Add the frontend domain to the authorised domains in Firebase Authentication.

---

## Contact

> Have questions or suggestions?

- Email: `nehakumari21nov@gmail.com`
