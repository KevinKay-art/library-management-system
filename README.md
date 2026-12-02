# Library Management System

A full-stack library management application that allows patrons to explore books, manage reading lists, submit borrowing requests, book library spaces, and review books. Librarians can manage books, borrowing requests, and space bookings.

## Features

### Patron features
- Browse and search the book catalogue.
- Filter books by genre.
- View individual book details and availability.
- Register and log in securely.
- Add and remove books from a personal reading list.
- Submit borrowing requests and track their status.
- Book available library spaces.
- Submit book reviews and star ratings.

### Librarian features
- Add, edit, and delete books.
- Manage borrowing requests.
- Approve or reject borrowing requests.
- Mark borrowed books as returned.
- Manage and review space bookings.

### Additional features
- JWT-based authentication.
- Role-based access for patrons and librarians.
- Persistent reading lists.
- Book reviews and ratings.
- Borrowing due dates and overdue fine calculation.
- Booking conflict validation.

## Technology Stack

| Area | Technology |
|---|---|
| Frontend | React, Vite, JavaScript |
| Backend | NestJS, TypeScript |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JWT, bcrypt |
| Testing | Jest |
| API communication | REST |

## Project Structure

```text
library-management-system/
├── api/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   └── test/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   └── pages/
│   └── package.json
├── docs/
├── CONTRIBUTIONS.md
├── DEPLOYMENT.md
└── README.md
```

## Local Setup Instructions

### Prerequisites

- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the repository

```bash
git clone https://github.com/KevinKay-art/library-management-system.git
cd library-management-system
```

### 2. Configure and run the backend

```bash
cd api
npm install
```

Create an `.env` file using `.env.example` as a template. Configure the required database connection and authentication environment variables.

Run the database migrations:

```bash
npx prisma migrate dev
```

Seed the database:

```bash
npx prisma db seed
```

Start the backend:

```bash
npm run start:dev
```

The backend runs locally at:

`http://localhost:3000`

### 3. Configure and run the frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file in the `client` directory containing:

```env
VITE_API_URL=http://localhost:3000
```

Start the frontend:

```bash
npm run dev
```

The frontend runs locally at:

`http://localhost:5173`

## Testing

Run the backend unit tests from the `api` directory:

```bash
npm test -- --runInBand
```

Run the backend end-to-end tests:

```bash
npm run test:e2e
```

## Screenshots

Add screenshots of the completed application in this section before final submission. Suggested screenshots include:

- Home page and book catalogue.
- Book details and reviews.
- Reading list.
- Borrowing request workflow.
- Librarian dashboard.
- Space booking page.

## Deployment

The application is currently running locally. Production deployment is still pending.

- **Live frontend URL:** Pending deployment.
- **Live backend API URL:** Pending deployment.

See [DEPLOYMENT.md](DEPLOYMENT.md) for deployment preparation and instructions.

## Contributions

See [CONTRIBUTIONS.md](CONTRIBUTIONS.md) for the individual contributions made by team members.

## License

This project was developed as part of a Library Management System capstone assignment.
