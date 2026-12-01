# Deployment Guide

## Current Deployment Status

The Library Management System is currently running locally and has not yet been deployed online.

The frontend and backend will be deployed separately, with a hosted PostgreSQL database.

**Live application URL:** To be added after deployment.

**API URL:** To be added after deployment.

## 1. Deployment Architecture

The application consists of three main parts:

- **Frontend:** React and Vite application in the `client` directory.
- **Backend:** NestJS API in the `api` directory.
- **Database:** PostgreSQL database managed through Prisma ORM.

## 2. Backend Deployment Preparation

Before deploying the backend:

1. Create a production PostgreSQL database.
2. Configure the following environment variables:

| Variable | Description |
|---|---|
| `DATABASE_URL` | Connection string for the production PostgreSQL database |
| `JWT_SECRET` | Secret used to sign authentication tokens |

3. Install dependencies:

```bash
cd api
npm install
```

4. Generate the Prisma Client:

```bash
npx prisma generate
```

5. Apply production database migrations:

```bash
npx prisma migrate deploy
```

6. Build the NestJS application:

```bash
npm run build
```

7. Start the production server:

```bash
npm run start:prod
```

## 3. Frontend Deployment Preparation

The frontend is located in the `client` directory.

Configure the following environment variable:

| Variable | Description |
|---|---|
| `VITE_API_URL` | Public URL of the deployed backend API |

Install dependencies and build the application:

```bash
cd client
npm install
npm run build
```

The production build is generated in the `client/dist` directory.

The hosting platform must also be configured to serve the React application correctly when users visit frontend routes directly.

## 4. Post-Deployment Verification

After deployment, verify the following:

- The frontend loads successfully.
- The backend API responds to requests.
- The application connects to the production PostgreSQL database.
- User registration and login work.
- Book browsing, searching and filtering work.
- Reading lists are saved and restored.
- Book reviews and ratings work