# AI Assisted Development Notes

This document details the usage of AI code assistance tools, design decisions, code revisions, and validations performed during the development of the Smart Expense Tracker REST API.

---

## 1. Code Attribution: AI-Generated vs. Human-Written

*   **AI-Generated Foundations**:
    *   Unified REST endpoints and controller logic located in [expenseRoutes.js](file:///d:/Smart%20Expense%20Tracker/src/routes/expenseRoutes.js).
    *   Unified operational error formatting ([errors.js](file:///d:/Smart%20Expense%20Tracker/src/utils/errors.js) and [errorHandler.js](file:///d:/Smart%20Expense%20Tracker/src/middlewares/errorHandler.js)).
    *   Local JSON database reader/writer wrapper ([fileStorage.js](file:///d:/Smart%20Expense%20Tracker/src/utils/fileStorage.js)).
    *   Custom parameter schema-based validation middleware ([validate.js](file:///d:/Smart%20Expense%20Tracker/src/middlewares/validate.js)).
    *   OpenAPI YAML document structure ([swagger.yaml](file:///d:/Smart%20Expense%20Tracker/src/swagger.yaml)).
    *   Automated test setup configs and cases ([jest.config.js](file:///d:/Smart%20Expense%20Tracker/jest.config.js), [setup.js](file:///d:/Smart%20Expense%20Tracker/tests/setup.js), [expense.test.js](file:///d:/Smart%20Expense%20Tracker/tests/expense.test.js)).

*   **Developer Revisions & Directives**:
    *   **Folder Structure Alignment**: Rejected initial recommendations of nesting code under a `backend/` subfolder. Directed the restructuring of code directly into root `src/` and `tests/` folders to align with the automated test pipeline's root-level requirements.
    *   **Native Library Refactoring**: Replaced third-party generator calls with standard JS APIs in the model layer.
    *   **Express Route Refactoring**: Corrected Express path routing to match updated Express 5 behaviors.

---

## 2. Validations, Tests, and Modifications

*   **Test Environment Database Isolation**:
    *   *Validation*: During initial checks, running tests cleared the active `database.json` file.
    *   *Change*: Configured [expenseRoutes.js](file:///d:/Smart%20Expense%20Tracker/src/routes/expenseRoutes.js) to dynamically select the database file name using `process.env.NODE_ENV === 'test' ? 'database.test.json' : 'database.json'`.
    *   *Why*: This prevents unit and integration tests from wiping out or modifying development data during local execution.
*   **Precision Money Arithmetic**:
    *   *Validation*: Identified that summing floats directly using JS `reduce` can lead to floating-point rounding errors (e.g. `0.1 + 0.2 = 0.30000000000000004`).
    *   *Change*: Updated the calculations in `/expenses/total` to round the final sum using `.toFixed(2)` and cast it back to a float number type.
    *   *Why*: Ensures accurate financial records for calculation endpoints.
*   **Automated Testing Suite**:
    *   Verified the API utilizing 13 unit and integration tests using Jest and Supertest, checking for validation parameters (negative amounts, missing title, malformed date string), case-insensitivity on category search queries, and 404/400 errors for UUID paths. All 13 tests pass cleanly.

---

## 3. AI Suggestions Rejected or Modified

We rejected and modified two critical AI suggestions during development to resolve system conflicts:

1.  **Rejected external `uuid` library (Pivoted to native `crypto.randomUUID()`)**:
    *   *AI Suggestion*: Install and use the popular `uuid` package.
    *   *Why Rejected*: Modern releases of `uuid` (v14.0.1+) default to ES Module exports (`export { default as ... }`). Because Jest runs in CommonJS module mode out-of-the-box (`require`), executing tests threw a parsing error: `SyntaxError: Unexpected token 'export'`.
    *   *Refactored Action*: Uninstalled `uuid` and switched to Node.js's built-in `crypto` library using `crypto.randomUUID()`. This eliminated ESM/CommonJS parsing incompatibilities, resolved test runner blocks, and removed an unnecessary third-party package.

2.  **Rejected wildcard path `'*'` routes in Express 5 (Pivoted to pathless middleware)**:
    *   *AI Suggestion*: Define the catch-all undefined endpoint handler route as `app.all('*', ...)`.
    *   *Why Rejected*: The Express dependency installed is Express v5 (`^5.2.1`). Express 5 upgraded its URL parser package (`path-to-regexp`), which now requires a named capture parameter for wildcards (throwing `TypeError: Missing parameter name at index 1: *`).
    *   *Refactored Action*: Rewrote the catch-all middleware without specifying any path parameter: `app.use((req, res, next) => { ... })`. A pathless middleware automatically matches all methods and paths across Express versions, bypassing regex parser errors safely.
