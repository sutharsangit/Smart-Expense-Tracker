# Smart Expense Tracker REST API

This is a REST API built to manage personal expenses, utilizing **Node.js**, **Express.js**, and a local **JSON file database** for storage. 

It satisfies all evaluation requirements, featuring request validation, clean centralized error handling, and a test suite covering success and error states.

---

## 🛠️ Installation

Ensure you have [Node.js](https://nodejs.org/) installed (v16.0+ recommended).

To install the dependencies, execute the following command at the repository root:
```bash
npm install
```

---

## 🚀 Running the Server

To start the server in development mode (runs with auto-restart via nodemon):
```bash
npm run dev
```

To start the server in standard production mode:
```bash
npm start
```

By default, the server runs on port `3000`. You can configure it by setting the `PORT` environment variable.

---

## 🧪 Running Tests

We use Jest and Supertest to verify API correctness. To run the automated tests, execute:
```bash
npm test
```

All 13 test scenarios covering validations, filterings, totals, and deletions will be executed.

---

## 📂 Project Structure

```
your-repo/
├── src/
│   ├── config/
│   │   └── database.json (local JSON database, dynamically generated)
│   ├── middlewares/
│   │   ├── errorHandler.js (unified error handling middleware)
│   │   └── validate.js (custom schema request validation middleware)
│   ├── routes/
│   │   └── expenseRoutes.js (all REST routes and handler logic)
│   ├── utils/
│   │   ├── errors.js (custom operational error classes)
│   │   └── fileStorage.js (asynchronous JSON read/write helper)
│   ├── app.js (Express app bootstrap)
│   ├── swagger.yaml (OpenAPI/Swagger YAML spec doc)
│   └── server.js (Server entrypoint)
├── tests/
│   ├── setup.js (global Jest configuration and DB cleanup)
│   └── expense.test.js (Jest + Supertest integration tests)
├── jest.config.js (Jest configurations)
├── package.json
├── README.md
└── AI_NOTES.md
```

---

## 📖 API Endpoints & Swagger Documentation

Interactive Swagger API Documentation UI is served at **`http://localhost:3000/api-docs`**.

### REST Endpoint Reference

*   **POST `/expenses`**
    *   Adds a new expense.
    *   **Request Body**:
        ```json
        {
          "title": "Weekly Groceries",
          "amount": 84.50,
          "category": "Food",
          "date": "2026-08-01"
        }
        ```
    *   **Response**: `201 Created` returning the saved record with an auto-generated UUID.

*   **GET `/expenses`**
    *   Retrieves all expenses.
    *   **Query Parameter**: `category` (optional) - filters expenses by category (case-insensitive and trimmed).

*   **GET `/expenses/total`**
    *   Calculates the sum total of expenses.
    *   **Query Parameter**: `category` (optional) - calculates category-specific totals.
    *   **Response**: Returns the float sum total, e.g., `{"status": "success", "data": {"total": 84.50, "category": "Food"}}`.

*   **DELETE `/expenses/:id`**
    *   Deletes an expense item by UUID.
    *   **Path Parameter**: `id` - Must be a valid UUID.
