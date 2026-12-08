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
