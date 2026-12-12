# Laundry Service Management System

A React + Vite frontend, Express API, and MongoDB Atlas database.

## Project structure
- `frontend/` — React application; deploy this folder to Vercel.
- `backend/` — Express API; deploy this folder to Render.
- `render.yaml` — Render service blueprint.
- `vercel.json` — Vercel single-page-app route fallback.

## Requirements
- Node.js 20 or newer
- MongoDB Atlas database

## Local setup

### 1. Configure the backend

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` and set:
- `MONGODB_URI`: your MongoDB Atlas connection string, including `/laundry_app` as the database name.
- `JWT_SECRET`: generate one with `openssl rand -base64 64`.
- `ADMIN_EMAIL`: the email address that should receive the admin role on registration.

Never commit `.env` or share its values.

### 2. Start the backend

```bash
cd backend
npm install
npm run dev
```

The local API uses port `5001` by default. Check:
- `http://localhost:5001/health` — API process responds.
- `http://localhost:5001/health/ready` — API and MongoDB are connected.

The backend intentionally does not start listening if MongoDB or the JWT secret is misconfigured. This prevents a misleading healthy-but-nonfunctional API.

### 3. Configure and start the frontend

In a second terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

## Deploy backend to Render

Create a Web Service from your GitHub repository:
- Root Directory: `backend`
- Build Command: `npm install`
- Start Command: `npm start`
- Health Check Path: `/health/ready`

Set these environment variables in Render:
- `NODE_ENV` = `production`
- `MONGODB_URI` = your Atlas connection string
- `JWT_SECRET` = a unique random secret (at least 32 characters)
- `FRONTEND_URL` = your exact Vercel origin, for example `https://your-app.vercel.app` (no trailing slash)
- `ADMIN_EMAIL` = your admin registration email

Render provides `PORT` automatically. Do not hardcode it in the Render dashboard.

## Deploy frontend to Vercel

Import the same GitHub repository:
- Root Directory: `frontend`
- Framework: Vite
- Build Command: `npm run build`
- Output Directory: `dist`

Set this Vercel environment variable:
- `VITE_API_URL` = `https://YOUR-RENDER-SERVICE.onrender.com/api`

Production builds default to `https://laundry-nuyr.onrender.com/api` when `VITE_API_URL` is unset. Set it explicitly if using a different backend. Ensure Render's `FRONTEND_URL` matches the exact deployed Vercel origin (scheme and domain, no trailing slash), then redeploy the backend if you changed it.

## API reference

Base URL: `https://laundry-nuyr.onrender.com`

All authenticated endpoints use `Authorization: Bearer <token>`. Import [`postman/Laundry API.postman_collection.json`](./postman/Laundry%20API.postman_collection.json) into Postman and set `adminEmail`, `customerEmail`, `adminPassword`, and `customerPassword` in a local Postman environment. Run the Authentication folder first; its login scripts save the bearer tokens. Then run the Orders folder to create an order, save its ID, update it, and delete it.

### Authentication

| Method | Endpoint | Request body |
| --- | --- | --- |
| POST | `/api/auth/register` | `{ "name": "Admin Name", "email": "admin@example.com", "password": "password123" }` |
| POST | `/api/auth/login` | `{ "email": "admin@example.com", "password": "password123" }` |

Registration and login are shared by admins and customers. The account whose email exactly matches the backend's `ADMIN_EMAIL` setting is assigned the admin role; role cannot be selected in the request body. Login returns a bearer token, which the Postman login requests save to the collection variables.

To create an admin login, the app owner must set `ADMIN_EMAIL` in the backend deployment, register using that exact email, and choose a private password during registration. There is no shared/default admin password; do not put credentials in source code or share them in the repository.

### Orders

| Method | Endpoint | Access |
| --- | --- | --- |
| GET | `/api/orders` | Admin: all orders; customer: own orders |
| GET | `/api/orders/:id` | Admin or order owner |
| POST | `/api/orders` | Customer; body: `{ "service": "Wash", "quantity": 2, "pickupDate": "2026-12-20", "notes": "" }` |
| PUT | `/api/orders/:id` | Admin; update order fields |
| PATCH | `/api/orders/:id/status` | Admin; body: `{ "status": "Washing" }` |
| DELETE | `/api/orders/:id` | Admin, or owner while order status is `Pending` |

Order prices are calculated from the selected service's current price. For compatibility with the older frontend, `Wash & Fold` is accepted and priced using the `Wash` service while retaining the selected label on the order. Supported statuses are `Pending`, `Picked Up`, `Washing`, `Ready`, and `Delivered`.

### Services

| Method | Endpoint | Access |
| --- | --- | --- |
| GET | `/api/services` | Public |
| POST | `/api/services` | Admin; body: `{ "name": "Steam Press", "price": 25, "description": "Optional details" }` |
| PUT | `/api/services/:id` | Admin; partial updates to `name`, `price`, and/or `description` |
| DELETE | `/api/services/:id` | Admin |

The backend runs a one-time migration that fills in any missing built-in service options without replacing existing service prices: Wash (20), Wash & Iron (30), Dry Clean (80), and Iron (10). After migration, deleting a service will not cause it to be recreated on restart. Prices are in the app's configured currency.

## Important security notes
- Do not put `MONGODB_URI` or `JWT_SECRET` in frontend environment variables.
- Do not commit `.env` files.
- Only the address configured in `ADMIN_EMAIL` gets the admin role during registration. All other new accounts are customers.
- For MongoDB Atlas, allow network access for your Render service. `0.0.0.0/0` is convenient for a starter deployment but is broader than ideal; keep database credentials strong and private.
