# HelpDesk RBAC API

A robust, production-grade Node.js and Express API built to demonstrate advanced Role-Based Access Control (RBAC). This backend powers a HelpDesk ticketing system where users have distinct permissions based on their assigned roles.

## 🏗 Architecture & Code Quality Highlights

This project was built with a strict focus on scalable, maintainable, and secure enterprise architecture:

- **TypeScript Integration:** Strict typing for requests, responses, models, and custom type definitions (e.g., extending the Express Request object via `express.d.ts` for authenticated users).
- **Environment Configuration Wrapper:** Centralized `envConfig` module abstracts direct `process.env` access, ensuring environment variables are validated and safely accessible throughout the codebase.
- **Database Abstraction:** Mongoose JSON serialization is globally configured to map MongoDB's native `_id` to a standard `id` field. This successfully abstracts the underlying database technology from the client payload.
- **Centralized Error Handling:** A custom `CustomError` class and global error-handling middleware ensure consistent API responses. Error responses intelligently hide stack traces in production (`NODE_ENV=PROD`) while providing debugging context in development.
- **Async Handler Wrapper:** An `asyncHandlerWrapper` utility completely eliminates repetitive `try/catch` blocks in controllers, keeping business logic clean and readable.
- **Input Validation:** `Zod` schema validation is utilized at the route level to ensure malformed data never reaches the database or controller logic.
- **Standardized Responses:** A dedicated `sendResponse` utility formats all successful API responses into a consistent JSON structure.
- **Clean Architecture:** Strict separation of concerns with isolated `routes`, `controllers`, `models`, `middlewares`, `utils`, and `constants` (for roles and statuses).

## 🔐 Role-Based Access Control (RBAC) & Constraints

The system enforces three distinct roles (`Admin`, `Manager`, `Employee`) with strict authorization middlewares and database-level business logic:

1. **Admin:**
    - Has full system access.
    - **Privileges:** Can view tickets, view analytics, create tickets, update any ticket, and delete tickets. Can also create new users.
    - **Constraints:** Cannot be assigned to a ticket (enforced during ticket creation/updates).
2. **Manager:**
    - **Privileges:** Can view tickets, update ticket statuses, and assign tickets.
    - **Constraints:** Cannot delete tickets.
3. **Employee:**
    - **Privileges:** Can create tickets and view the ticket list.
    - **Constraints:** Cannot update or delete tickets. Cannot assign a ticket to a Manager.

## 🚀 Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB (via Mongoose)
- **Language:** TypeScript
- **Validation:** Zod
- **Security:** JWT (JSON Web Tokens), bcrypt
- **Dev Tools:** `tsx` for execution, `nodemon` for hot-reloading.

## 💻 Local Setup Instructions

1. **Clone the repository**

    ```bash
    git clone https://github.com/Pinak-Dwivedi/HelpDesk.git
    cd api
    ```

2. **Install dependencies**

    ```bash
    npm install
    ```

3. **Environment Variables**
   Create a `.env` file in the root of api directory and add the following:

    ```env
    NODE_ENV=DEV
    PORT=3000
    JWT_SECRET=your_super_secret_jwt_key
    JWT_EXPIRY=1d
    DEV_DB_URI=your_development_mongodb_uri
    PROD_DB_URI=your_production_mongodb_uri
    ```

4. **Run the Application**

    _Development Mode (Hot-reloading via nodemon & tsx):_

    ```bash
    npm run dev
    ```

    _Production Build:_

    ```bash
    npm run build
    npm run start
    ```

## 📡 API Endpoints Overview

All protected routes require a valid JWT passed in the `Authorization` header as a Bearer token.

### Authentication (`/api/v1/auths`)

- `POST /login` - Authenticate and receive a JWT. (Public)
- `GET /me` - Retrieve the profile of the currently authenticated user. (Protected)
- `POST /` - Create a new user account. (Protected: **Admin Only**)

### Tickets (`/api/v1/tickets`)

- `GET /` - List tickets. (Protected: **All Authenticated Users**)
- `POST /` - Create a new ticket. (Protected: **All Authenticated Users**)
- `PUT /:id` - Update a ticket's status or assignee. (Protected: **Admin, Manager**)
- `DELETE /:id` - Delete a ticket. (Protected: **Admin Only**)
- `GET /analytics` - Get ticket counts grouped by status. (Protected: **Admin Only**)
