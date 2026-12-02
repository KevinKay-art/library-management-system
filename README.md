# Library Management System

A full-stack library management application that allows patrons to explore books, manage reading lists, submit borrowing requests, book library spaces, and review books. Librarians can manage books, borrowing requests, and space bookings.

## Live Application

- **Frontend:** https://library-management-system-one-psi-90.vercel.app/
- **Backend API:** https://library-management-system-s0f5.onrender.com
- **Database:** PostgreSQL hosted on Neon.

## Features

### Patron Features
- Browse and search the book catalogue.
- Filter books by genre.
- View individual book details and availability.
- Register and log in securely.
- Add and remove books from a personal reading list.
- Submit borrowing requests and track their status.
- Book available library spaces.
- Submit book reviews and star ratings.

### Librarian Features
- Add, edit, and delete books.
- Manage borrowing requests.
- Approve or reject borrowing requests.
- Mark borrowed books as returned.
- Manage and review space bookings.

### Additional Features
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
| Database | PostgreSQL (Neon) |
| ORM | Prisma |
| Authentication | JWT, bcrypt |
| Testing | Jest |
| API communication | REST |
| Frontend hosting | Vercel |
| Backend hosting | Render |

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
- PostgreSQL database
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

Run database migrations:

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

Run backend unit tests from the `api` directory:

```bash
npm test -- --runInBand
```

Run backend end-to-end tests:

```bash
npm run test:e2e
```

## Screenshots

### Homepage and Book Catalogue
![Library homepage](screenshots/homepage.jpg)

### Manage Books
![Manage books](screenshots/manage-books.jpg)

### Book Details and Reviews
![Book details and reviews](screenshots/book-details-reviews.jpg)

### Reading List
![Reading list](screenshots/reading-list.jpg)

### Borrow Requests Management
![Borrow requests](screenshots/borrow-requests.jpg)

### Book a Library Space
![Book a space](screenshots/book-a-space.jpg)

### Space Booking Management
![Booking management](screenshots/booking-management.jpg)
## Deployment

The application is deployed using the following services:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** Neon PostgreSQL

Production URLs:

- **Live frontend:** https://library-management-system-one-psi-90.vercel.app/
- **Live backend:** https://library-management-system-s0f5.onrender.com

The backend connects to the Neon PostgreSQL database, while the frontend communicates with the backend through the configured `VITE_API_URL` environment variable.

See [DEPLOYMENT.md](DEPLOYMENT.md) for deployment steps and configuration details.

## Contributions

See [CONTRIBUTIONS.md](https://github.com/KevinKay-art/library-management-system/blob/master/CONTRIBUTIONS.md) for the individual contributions made to this project.

## Project Presentation

[View or download the Library Management System Capstone Presentation (PDF)](https://drive.google.com/file/d/1vo_jCCBzoCkZNMaiHv9VV8NiRSBlMFtE/view?usp=sharing)

## License

This project was developed as part of a Library Management System capstone assignment.
