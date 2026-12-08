# SwiftParcel – Courier Booking & Tracking System

SwiftParcel is a full-stack courier management web application built for a college practical examination using React.js (Vite) on the frontend and Node.js, Express, MongoDB (Mongoose), and JWT on the backend.

---

## Task 1 – React Component Architecture, Routing and State

- **Frontend Stack:** React.js, Vite, JavaScript, React Router DOM, React Context API (`useState`, `useContext`), and normal CSS (`frontend/src/index.css`).
- **AuthContext (`frontend/src/context/AuthContext.jsx`):** Manages `customer`, `token`, `role`, `login()`, and `logout()`.
- **LoginPage (`frontend/src/pages/LoginPage.jsx`):** Email/password validation, role testing (`customer` / `agent`), and redirect to `/book`.
- **NavBar (`frontend/src/components/NavBar.jsx`):** Uses React Router `<Link>` for navigation, shows `Agent Panel` only for `agent`, and renders `Logout` when authenticated.
- **ProtectedRoute (`frontend/src/components/ProtectedRoute.jsx`):** Redirects unauthenticated users to `/` and unauthorized roles to `/my-parcels`.
- **ParcelCard (`frontend/src/components/ParcelCard.jsx`):** Presentational card with status colour map (`booked`, `in-transit`, `out-for-delivery`, `delivered`, `cancelled`), `EXPRESS` badge, and `Cancel Parcel` button for `booked` parcels.
- **BookParcelPage (`frontend/src/pages/BookParcelPage.jsx`):** Controlled booking form with live charge estimation (`50 + 20 × weightKg`, multiplied by `1.5` for `express`, rounded to nearest rupee).

### Frontend Setup & Run Commands

```powershell
cd frontend
npm install
npm run dev
```

*(On Windows PowerShell where script execution policy restricts `npm.ps1`, use `npm.cmd install` and `npm.cmd run dev`.)*

---

## Task 2 – API Consumption, Lazy Loading and Measured Performance

- **Vite Environment Variable (`frontend/.env`, `frontend/.env.example`):**
  ```env
  VITE_API_URL=http://localhost:5000
  ```
- **MyParcelsPage (`frontend/src/pages/MyParcelsPage.jsx`):** Fetches `GET /api/v1/parcels/my` with `Authorization: Bearer <token>`, handles `401` logout/redirect, filters parcels client-side (`All`, `booked`, `in-transit`, `out-for-delivery`, `delivered`, `cancelled`), and cancels parcels via `PATCH /api/v1/parcels/:id/cancel` using MongoDB `_id` without re-fetching.
- **BookParcelPage (`frontend/src/pages/BookParcelPage.jsx`):** Submits bookings to `POST /api/v1/parcels` and displays the server-returned `trackingId`.
- **Lazy Loading (`frontend/src/App.jsx`):** `AgentPanel` is loaded via `React.lazy(() => import("./pages/AgentPanel"))` inside `<Suspense fallback={<div>Loading agent tools…</div>}>`.

### Build Size Measurement (Actual `npm run build` Output)

| Build | Main JS bundle size |
| --- | --- |
| Before lazy loading | `275.12 kB` (gzip: `86.52 kB`) — `index-c7oKv4sx.js` *(Task 1 commit `dc3724e` baseline: `272.36 kB` / gzip: `85.73 kB`)* |
| After lazy loading | `275.84 kB` (gzip: `87.01 kB`) — `index-BesgsbZV.js` + separate `AgentPanel-DydHwT5y.js` (`1.26 kB`, gzip: `0.54 kB`) |

`React.lazy()` splits `AgentPanel` into a separate chunk (`AgentPanel-DydHwT5y.js`) so regular customers do not download agent-only code during initial page load.

---

## Task 3 – Express REST API, Middleware Pipeline and JWT Authentication

### 1. Backend Folder Structure

```text
backend/
  config/
    db.js
  models/
    Customer.js
    Hub.js
    Parcel.js
  middleware/
    requestLogger.js
    authGuard.js
    authorize.js
    validateParcel.js
    errorHandler.js
  routes/
    authRoutes.js
    hubRoutes.js
    parcelRoutes.js
  server.js
  package.json
  .env
  .env.example
  .gitignore
```

### 2. MongoDB Setup

1. Install **MongoDB Community Server** (or use a MongoDB Atlas connection string).
2. Ensure the MongoDB service is running locally on `127.0.0.1:27017` (or start `mongod`).
3. Set `MONGO_URI` in `backend/.env` (for example `mongodb://127.0.0.1:27017/swiftparcel`).
4. `backend/config/db.js` connects to MongoDB via `mongoose.connect(process.env.MONGO_URI)` before the Express server begins listening.

### 3. Environment Variable Configuration

Create `backend/.env` from `backend/.env.example` (`.env` is listed in `backend/.gitignore` and must never be committed):

```env
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=your_jwt_secret_here
PORT=5000
```

### 4. How to Run the Backend

```powershell
cd backend
npm install
npm start
```

Or directly with Node:

```powershell
node server.js
```

### 5. All Eight API Endpoints

| # | Method | Endpoint | Access Permission | Description |
| --- | --- | --- | --- | --- |
| 1 | `POST` | `/api/v1/auth/register` | Public | Registers a new customer (hashes password with bcrypt, forces `role = "customer"`, returns `201` or `409` on duplicate email) |
| 2 | `POST` | `/api/v1/auth/login` | Public | Verifies credentials with `bcrypt.compare()`, returns `1h` JWT and safe customer details |
| 3 | `GET` | `/api/v1/hubs` | Public | Returns list of courier hubs from MongoDB |
| 4 | `PATCH` | `/api/v1/hubs/:id` | Agent only (`authGuard` + `authorize('agent')`) | Toggles `isOperational` (`true` ↔ `false`) on the specified hub |
| 5 | `POST` | `/api/v1/parcels` | Customer only (`authGuard` + `authorize('customer')` + `validateParcel`) | Validates operational origin hub, calculates charge on backend, generates unique `trackingId`, saves parcel with `booked` status |
| 6 | `GET` | `/api/v1/parcels/my` | Customer only (`authGuard` + `authorize('customer')`) | Returns parcels belonging to `req.user.id` (populated without password hashes) |
| 7 | `PATCH` | `/api/v1/parcels/:id/cancel` | Parcel owner only (`authGuard`) | Verifies ownership (`parcel.customerId === req.user.id`) and allows cancelling only when `status === "booked"` |
| 8 | `PATCH` | `/api/v1/parcels/:id/status` | Agent only (`authGuard` + `authorize('agent')`) | Advances parcel status one step forward (`booked` → `in-transit` → `out-for-delivery` → `delivered`) |

### 6. Authentication Workflow

1. A user registers via `POST /api/v1/auth/register` (password hashed using `bcrypt` with 10 salt rounds; `role` is always `"customer"`).
2. The user logs in via `POST /api/v1/auth/login`; the server compares the password via `bcrypt.compare()` and signs a JWT containing `{ id: customer._id, role: customer.role }` with `expiresIn: "1h"`.
3. For protected routes, the client sends `Authorization: Bearer <token>`.
4. `authGuard` verifies the token using `process.env.JWT_SECRET` and attaches `req.user = { id: decoded.id, role: decoded.role }` (or returns `401` if missing, invalid, or expired).
5. `authorize(...roles)` checks `req.user.role` and returns `403` if the role is not permitted.

### 7. Middleware Pipeline Order (`backend/server.js`)

1. `app.use(requestLogger)` — logs `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]` using `res.on('finish')`
2. `app.use(express.json())` (followed by `app.use(cors())` for frontend access)
3. API routers:
   - `app.use('/api/v1/auth', authRoutes)`
   - `app.use('/api/v1/hubs', hubRoutes)`
   - `app.use('/api/v1/parcels', parcelRoutes)`
4. `app.use(notFoundHandler)` — catches unknown routes with `404`
5. `app.use(errorHandler)` — global error handler registered last

### 8. Error Response Format

Every error returns structured JSON without stack traces or sensitive fields:

```json
{
  "success": false,
  "message": "Meaningful error message"
}
```

Status codes used: `400` (validation/bad input), `401` (missing/invalid/expired JWT or bad login), `403` (forbidden role/non-owner), `404` (resource or route not found), `409` (duplicate email), `500` (internal server error).

### 9. Richardson Maturity Model Level

The SwiftParcel API reaches **Level 2 (HTTP Verbs & Status Codes)**.
It organizes endpoints around resource URIs (`/api/v1/hubs`, `/api/v1/parcels`) and uses proper HTTP methods (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS hypermedia links required for Level 3.

---

## Task 4 – MongoDB + Mongoose Schema Design, Validation and Business Rules

### 1. MongoDB Connection (`MONGO_URI`)

`backend/config/db.js` loads `MONGO_URI` via `dotenv` from `backend/.env` (never committed to Git; `backend/.env.example` holds placeholder values), connects via `mongoose.connect(process.env.MONGO_URI)`, logs a confirmation message on success, and logs/throws structured connection errors on failure.

### 2. Customer Schema (`backend/models/Customer.js`)

| Field | Type & Rules |
| --- | --- |
| `name` | `String`, required, trimmed |
| `email` | `String`, required, unique, lowercase, valid email pattern |
| `password` | `String`, required, `select: false` (explicitly selected via `.select("+password")` only during login) |
| `phone` | `String`, optional, 10–15 digits |
| `role` | `String`, enum `["customer", "agent", "admin"]`, default `"customer"` |
| `timestamps` | `{ timestamps: true }` (`createdAt`, `updatedAt`) |

### 3. Hub Schema (`backend/models/Hub.js`)

| Field | Type & Rules |
| --- | --- |
| `name` | `String`, required |
| `city` | `String`, required |
| `pincode` | `String`, required, regex `/^[0-9]{6}$/` (exact 6 digits) |
| `isOperational` | `Boolean`, default `true` |
| `timestamps` | `{ timestamps: true }` |

### 4. Parcel Schema (`backend/models/Parcel.js`)

| Field | Type & Rules |
| --- | --- |
| `trackingId` | `String`, required, unique |
| `customerId` | `ObjectId` (`ref: "Customer"`), required |
| `originHubId` | `ObjectId` (`ref: "Hub"`), required |
| `destinationCity` | `String`, required |
| `weightKg` | `Number`, required, min `0.1`, max `30` |
| `serviceType` | `String`, enum `["standard", "express"]`, default `"standard"` |
| `charge` | `Number`, min `0` |
| `status` | `String`, enum `["booked", "in-transit", "out-for-delivery", "delivered", "cancelled"]`, default `"booked"` |
| `timestamps` | `{ timestamps: true }` |

### 5. Compound Index Explanation

```js
parcelSchema.index({
  customerId: 1,
  createdAt: -1,
});
```

This compound index organizes parcel documents by `customerId` ascending and `createdAt` descending, allowing `GET /api/v1/parcels/my` to fetch a customer's newest parcels directly from the index without scanning or sorting the entire `parcels` collection.

### 6. Hub Seed Instructions (`backend/seedHubs.js`)

`backend/seedHubs.js` connects to `MONGO_URI`, upserts 3 Gujarat hubs (`Ahmedabad Central Hub` operational, `Vadodara Hub` operational, `Surat Hub` `isOperational: false`) so repeated runs never create duplicates, logs each result, and closes the MongoDB connection.

Run from `backend/`:

```powershell
npm run seed
```
*(Or `npm.cmd run seed` / `node seedHubs.js` on PowerShell if `.ps1` scripts are restricted.)*

### 7. Parcel Charge Calculation

Calculated strictly on the backend (any client-sent `charge` is ignored):
- **Standard:** `Math.round(50 + 20 * weightKg)` (e.g., `2 kg standard = ₹90`)
- **Express:** `Math.round((50 + 20 * weightKg) * 1.5)` (e.g., `2 kg express = ₹135`)

### 8. Tracking ID Generation

Generated on the backend using `SP` + current timestamp (`Date.now()`) + 4 random digits (e.g., `SP17652000001234`), enforced unique in MongoDB.

### 9. Parcel Status Progression

`PATCH /api/v1/parcels/:id/status` (agent only) uses:

```js
const FLOW = ["booked", "in-transit", "out-for-delivery", "delivered"];
```

A parcel can advance strictly to `FLOW[currentIndex + 1]`. Skipping a status, moving backwards, or updating a `delivered` or `cancelled` parcel returns HTTP `400`.

### 10. Cancellation Business Rule

`PATCH /api/v1/parcels/:id/cancel` verifies parcel existence (`404`), checks ownership (`parcel.customerId === req.user.id`, else `403`), and allows cancelling **only** when `status === "booked"` (otherwise returns `400`).

### 11. Database Error Handling (`backend/middleware/errorHandler.js`)

- `ValidationError` → HTTP `400` with `{ success: false, message: "Validation failed", errors: [...] }`
- Duplicate key (`code === 11000`) → HTTP `409` with `{ success: false, message: "Email or tracking ID already exists" }`
- `CastError` (invalid ObjectId) → HTTP `400` with `{ success: false, message: "Invalid ID format." }`
- Other unhandled errors → HTTP `500` with `{ success: false, message: "Internal server error" }` (no raw stack traces)

### 12. Example Responses & Practical Report Samples

**Successful Parcel Booking (`POST /api/v1/parcels` – HTTP 201):**

```json
{
  "success": true,
  "parcel": {
    "_id": "67a9f2c18e12b34c56d78901",
    "trackingId": "SP17652000001234",
    "customerId": "67a9f1008e12b34c56d78888",
    "originHubId": "67a9f0508e12b34c56d78777",
    "destinationCity": "Pune",
    "weightKg": 2,
    "serviceType": "express",
    "charge": 135,
    "status": "booked",
    "createdAt": "2026-12-08T09:00:00.000Z",
    "updatedAt": "2026-12-08T09:00:00.000Z"
  }
}
```

**Invalid Weight Validation Error (`POST /api/v1/parcels` with `weightKg: 0.05` – HTTP 400):**

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "weightKg must be at least 0.1"
  ]
}
```

**Duplicate Key Error (`POST /api/v1/auth/register` with existing email – HTTP 409):**

```json
{
  "success": false,
  "message": "Email or tracking ID already exists"
}
```

### 13. Postman / Thunder Client Test Cases

1. Verify MongoDB connects on `npm start` and 3 hubs seed via `npm run seed` (`Surat Hub` has `isOperational: false`).
2. Test `Customer` validation (missing email/password → `400`), duplicate email (`409`), and verify password hash is stored in MongoDB and excluded from API responses.
3. Test `Hub` pincode validation (`"12345"` → `400`) and operational check (`Surat Hub` → `400`; nonexistent hub ID → `400`).
4. Test `Parcel` weight limits (`0.05` → `400` `ValidationError`, `35` → `400` `ValidationError`), invalid `serviceType` (`400`), standard (`2 kg` → `₹90`), express (`2 kg` → `₹135`), client-sent `charge` ignored, and generated `SP...` `trackingId`.
5. Test cancellation ownership (`403` for non-owner, `200` for owner when `booked`, `400` when `in-transit`/`delivered`).
6. Test agent status progression (`booked → in-transit` → `200`; skipping or backward move → `400`; delivered/cancelled → `400`).
7. Test `GET /api/v1/parcels/my` returns newest first (`createdAt: -1`) with `originHubId` populated (`name`, `city`).
8. Test malformed MongoDB ObjectId (`CastError` → `400`).
