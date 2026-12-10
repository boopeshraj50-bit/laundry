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

After deployment, ensure Render's `FRONTEND_URL` matches the exact Vercel domain, then redeploy the backend if you changed it.

## Important security notes
- Do not put `MONGODB_URI` or `JWT_SECRET` in frontend environment variables.
- Do not commit `.env` files.
- Only the address configured in `ADMIN_EMAIL` gets the admin role during registration. All other new accounts are customers.
- For MongoDB Atlas, allow network access for your Render service. `0.0.0.0/0` is convenient for a starter deployment but is broader than ideal; keep database credentials strong and private.
