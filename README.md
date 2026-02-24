# Enterprise Helpdesk Service API

RESTful backend service for enterprise-grade helpdesk and request management. Managers oversee operations, support staff handle delegated requests, and members raise service requests.

## Tech Stack

- Node.js + Express
- MongoDB + Mongoose
- JWT for authentication
- bcrypt for password hashing
- Swagger UI for API docs

### Installation

```bash
npm install
```

### Seed the Database

This creates the three roles (MANAGER, SUPPORT, USER) and an initial manager account:

```bash
npm run seed
```

Default manager credentials:
- Email: `admin@example.com`
- Password: `admin123`

### Run the Server

```bash
npm run dev
```

Server runs at `http://localhost:3000`

API documentation available at `http://localhost:3000/docs`
