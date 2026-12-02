# Deployment Guide

## 1. Deployment Status

The Library Management System has been successfully deployed.

The application uses three hosting services:

| Component | Platform | Status |
|---|---|---|
| Frontend | Vercel | Deployed |
| Backend API | Render | Deployed |
| PostgreSQL Database | Neon | Connected |

### Live URLs

- **Frontend:** https://library-management-system-one-psi-90.vercel.app/
- **Backend API:** https://library-management-system-s0f5.onrender.com

## 2. Deployment Architecture

The application consists of three main components:

- **Frontend:** React and Vite application located in the `client` directory.
- **Backend:** NestJS REST API located in the `api` directory.
- **Database:** PostgreSQL database hosted on Neon and managed using Prisma ORM.

The frontend communicates with the backend through the deployed API URL. The backend connects to the Neon PostgreSQL database.

## 3. Database Deployment (Neon)

Neon was used to host the production PostgreSQL database.

Deployment steps:

1. Created a PostgreSQL project on Neon.
2. Created the production database.
3. Configured the database connection string in the backend environment variables.
4. Applied Prisma migrations to create the required database tables.
5. Generated the Prisma Client.
6. Seeded the database with initial genres, books, library spaces and the librarian account.

The following Prisma commands were used:

```bash
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
```

The database was verified using Prisma Studio.

## 4. Backend Deployment (Render)

The NestJS backend was deployed as a Web Service on Render.

### Configuration

| Setting | Value |
|---|---|
| Repository | KevinKay-art/library-management-system |
| Branch | master |
| Root Directory | api |
| Runtime | Node |
| Plan | Free |

### Build Command

```bash
npm install && npx prisma generate && npm run build
```

### Start Command

```bash
npx prisma migrate deploy && npm run start:prod
```

### Environment Variables

The following environment variables were configured in Render:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon PostgreSQL connection string |
| `JWT_SECRET` | Secret used for JWT authentication |
| `NODE_ENV` | Set to `production` |

Secret values are stored in the hosting platform and are not included in the repository.

### Backend URL

https://library-management-system-s0f5.onrender.com

The backend deployment completed successfully.

## 5. Frontend Deployment (Vercel)

The React frontend was deployed separately using Vercel.

### Configuration

| Setting | Value |
|---|---|
| Repository | KevinKay-art/library-management-system |
| Branch | master |
| Root Directory | client |
| Framework | Vite |

### Environment Variable

The following environment variable was configured in Vercel:

| Variable | Value |
|---|---|
| `VITE_API_URL` | `https://library-management-system-s0f5.onrender.com` |

### Build

Vercel automatically installed the frontend dependencies and generated the production build.

### Frontend URL

https://library-management-system-one-psi-90.vercel.app/

## 6. React Routing Configuration

During deployment, directly accessing application routes such as the librarian management pages initially returned a Vercel 404 error.

This was resolved by adding a `vercel.json` file inside the `client` directory.

The file contains:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

This configuration allows Vercel to serve the React application for direct navigation to frontend routes.

The change was committed and pushed to GitHub, triggering a new Vercel deployment.

## 7. Post-Deployment Verification

The deployed application was tested to confirm that its main features work correctly.

The following functionality was verified:

- Frontend loads successfully.
- Book catalogue retrieves books from the production database.
- Book details pages load correctly.
- Patron registration and login work.
- Librarian login works.
- Patron and librarian roles are correctly stored in the database.
- Reading list functionality works.
- Borrowing requests can be submitted.
- Librarians can manage borrowing requests and approve or reject them.
- Books can be marked as returned.
- Space bookings can be submitted.
- Librarians can view and manage space bookings.
- Book reviews and ratings work.
- Direct navigation to librarian management pages works after the routing fix.

## 8. Deployment Challenges and Solutions

### 8.1 Database Configuration

**Challenge:** The application needed to connect to a hosted PostgreSQL database instead of relying on the local development database.

**Solution:** Created a Neon PostgreSQL database, configured the production connection string and applied Prisma migrations.

### 8.2 Production Environment Variables

**Challenge:** The deployed backend and frontend required their own production environment configuration.

**Solution:** Configured the database connection and JWT secret in Render, and the deployed backend URL as `VITE_API_URL` in Vercel.

### 8.3 Frontend Routing

**Challenge:** Direct access to React routes returned a Vercel 404 error.

**Solution:** Added a `vercel.json` rewrite configuration in the client directory and redeployed the frontend.

### 8.4 Production User Roles

**Challenge:** The production database needed correctly configured librarian and patron accounts.

**Solution:** Seeded the production database and verified the user roles through Prisma Studio.

## 9. Security Considerations

- Sensitive environment variables are not committed to GitHub.
- JWT authentication protects secured application routes.
- Role-based authorization restricts librarian operations.
- Passwords are hashed using bcrypt.
- Production database credentials are stored in the hosting platform's environment variables.

## 10. Conclusion

The Library Management System was successfully deployed using Vercel, Render and Neon PostgreSQL.

The production application was tested, including authentication, book management, borrowing workflows, reading lists, reviews and library space bookings.

The deployed frontend and backend communicate successfully with the production database.