# Karanth Properties

A full-stack real estate platform for buyers and sellers, built with React, Express, Prisma, and PostgreSQL.

## Features

- Buyer and seller registration with JWT authentication and HttpOnly refresh cookies
- Public property search, filtering, sorting, details, and pagination
- Seller property publishing, editing, status changes, image uploads, enquiries, and site visits
- Buyer favourites, enquiries, site visits, and profile management
- Cloudinary property/profile image uploads
- PostgreSQL persistence through Prisma
- No admin role or approval workflow

## Prerequisites

- Node.js 20+
- PostgreSQL 16 or Docker Desktop

## Setup

1. Start PostgreSQL:

```powershell
cd "C:\Users\priya mr\OneDrive\Documents\Websites\Karanth Properties"
docker compose up -d postgres
```

2. Configure backend environment:

```powershell
Copy-Item backend/.env.example backend/.env
```

Set the JWT secrets and Cloudinary credentials in `backend/.env`.

3. Install dependencies and generate Prisma client:

```powershell
npm run install:all
cd backend
npx prisma migrate dev --name init
npm run db:seed
```

4. Start the application:

```powershell
cd ..
npm run dev
```

Frontend: `http://localhost:5173`

Backend: `http://localhost:5000`

## Build

```powershell
cd backend; npm run build
cd ../frontend; npm run build
```

## API

Base URL: `/api`

Core groups:
- `/api/auth`
- `/api/properties`
- `/api/favorites`
- `/api/enquiries`
- `/api/site-visits`
- `/api/users`
- `/api/uploads`

## Security

Passwords are hashed with bcrypt, access tokens are short-lived JWTs, refresh tokens are stored hashed and delivered in HttpOnly cookies, ownership checks are enforced in backend routes, and only `BUYER` and `SELLER` roles exist.
