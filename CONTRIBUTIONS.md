# Contribution Guidelines

Thank you for your interest in contributing to the Library Management System.

## Getting Started

1. Clone the repository:

```bash
git clone https://github.com/KevinKay-art/library-management-system.git
```

2. Navigate to the project directory:

```bash
cd library-management-system
```

3. Follow the setup instructions in `README.md` to configure the backend, frontend and database.

## Making Changes

1. Create a new branch for your changes:

```bash
git checkout -b feature/your-feature-name
```

2. Make your changes.
3. Test your changes before submitting them.
4. Check for whitespace errors:

```bash
git diff --check
```

5. Commit your changes:

```bash
git add .
git commit -m "Describe your changes"
```

6. Push your branch:

```bash
git push origin feature/your-feature-name
```

7. Open a Pull Request on GitHub describing your changes.

## Coding Guidelines

- Use clear and descriptive names for files, functions and variables.
- Follow the existing project structure.
- Keep frontend components reusable.
- Follow NestJS module, controller and service conventions.
- Validate incoming API data.
- Protect routes and resources that require authentication.
- Avoid committing passwords, API keys or environment files.

## Testing

Before submitting changes, run the relevant checks.

Backend:

```bash
cd api
npm test -- --runInBand
npm run build
```

Frontend:

```bash
cd client
npm run build
```

## Reporting Issues

When reporting a bug, include:

- A clear description of the problem.
- Steps to reproduce it.
- Expected behaviour.
- Actual behaviour.
- Relevant error messages or screenshots.

Thank you for helping improve the project!