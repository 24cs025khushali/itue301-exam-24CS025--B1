# SwiftParcel – Courier Booking & Tracking System

SwiftParcel is a React.js (Vite) frontend application for booking domestic courier parcels, estimating shipping charges live, tracking shipment statuses, cancelling bookings, and restricting agent tools to authorized delivery agents.

---

## Tech Stack

- **Frontend:** React.js, Vite, JavaScript
- **Routing:** React Router DOM (`BrowserRouter`, `Routes`, `Route`, `Link`, `Navigate`)
- **State Management:** React Context API (`AuthContext`), `useState`, `useEffect`, `useContext`
- **Styling:** Normal CSS (`src/index.css`) with white background, navy blue (`#0f2942`), and orange (`#f97316`) accents

---

## Task 1 Features (Preserved)

- **AuthContext (`src/context/AuthContext.jsx`):** Holds `customer`, `token`, `role`, and provides `login()` and `logout()`.
- **LoginPage (`src/pages/LoginPage.jsx`):** Email/password validation, role selection, and demo login for testing both `customer` and `agent` roles, redirecting to `/book` on login.
- **NavBar (`src/components/NavBar.jsx`):** Uses React Router `<Link>` for navigation and displays `Agent Panel` only for `agent` role and `Logout` when authenticated.
- **ProtectedRoute (`src/components/ProtectedRoute.jsx`):** Redirects unauthenticated users to `/` and non-agent users accessing `/agent` to `/my-parcels`.
- **ParcelCard (`src/components/ParcelCard.jsx`):** Presentational component accepting `{ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }` with status badge colour map, `EXPRESS` tag for express service, and `Cancel Parcel` button shown only when `status === "booked"`.

---

## Task 2 Features (API Integration & Lazy Loading)

### 1. Vite Environment Variable Setup

Create `frontend/.env` (ignored by Git) using `frontend/.env.example`:

```env
VITE_API_URL=http://localhost:5000
```

The frontend reads this base URL via:

```js
const API_URL = import.meta.env.VITE_API_URL;
```

### 2. API Endpoints Used by Task 2

All protected endpoints send `Authorization: Bearer <token>` from `AuthContext`:

| Feature | Method & Endpoint | Description |
| --- | --- | --- |
| Fetch customer parcels | `GET /api/v1/parcels/my` | Loads parcels on `MyParcelsPage` mount; redirects to `/` on `401` |
| Cancel a booked parcel | `PATCH /api/v1/parcels/:id/cancel` | Uses parcel MongoDB `_id`; updates only the cancelled parcel in state |
| Create a new booking | `POST /api/v1/parcels` | Sends `originHubId`, `destinationCity`, `weightKg`, `serviceType`; server computes final charge & `trackingId` |

### 3. Client-Side Status Filter

`MyParcelsPage` provides a status dropdown (`All`, `booked`, `in-transit`, `out-for-delivery`, `delivered`, `cancelled`) that filters the already-fetched `parcels` array using `.filter()` without triggering additional API requests.

---

## Frontend Setup & Run Commands

From the project root:

```powershell
cd frontend
npm install
npm run dev
```

*(On Windows PowerShell where script execution policy restricts `npm.ps1`, use `npm.cmd install` and `npm.cmd run dev`.)*

Production build & lint:

```powershell
npm run lint
npm run build
```

---

## Backend & MongoDB Setup Status

- A `backend/` directory and MongoDB setup instructions are **not yet present** in this repository.
- To test live Task 2 API requests, start the SwiftParcel backend server on `http://localhost:5000` (matching `VITE_API_URL` in `frontend/.env`) with MongoDB connected and these endpoints available:
  - `GET /api/v1/parcels/my`
  - `POST /api/v1/parcels`
  - `PATCH /api/v1/parcels/:id/cancel`

---

## Performance Evidence – Build Size Comparison (Lazy Loading)

`AgentPanel` is loaded dynamically in `src/App.jsx` using:

```jsx
const AgentPanel = React.lazy(() => import("./pages/AgentPanel"));
```

wrapped inside `<Suspense fallback={<div>Loading agent tools…</div>}>`.

### Measured `npm run build` (`dist/assets`) Results

- **Before lazy loading (Task 1 commit `dc3724e`):** `dist/assets/index-IfYxtf4a.js` = `272.36 kB` (`gzip: 85.73 kB`), no separate `AgentPanel` chunk.
- **Before lazy loading (Task 2 static import):** `dist/assets/index-c7oKv4sx.js` = `275.12 kB` (`gzip: 86.52 kB`), no separate `AgentPanel` chunk.
- **After lazy loading (Task 2 `React.lazy`):**
  - Main JS bundle filename: `dist/assets/index-BesgsbZV.js` (`275.84 kB`, `gzip: 87.01 kB`)
  - AgentPanel chunk filename: `dist/assets/AgentPanel-DydHwT5y.js` (`1.26 kB`, `gzip: 0.54 kB`)

| Build | Main JS bundle size |
| --- | --- |
| Before lazy loading | `275.12 kB` (gzip: `86.52 kB`) — `index-c7oKv4sx.js` (Task 1 baseline: `272.36 kB` / gzip: `85.73 kB`) |
| After lazy loading | `275.84 kB` (gzip: `87.01 kB`) — `index-BesgsbZV.js` + separate `AgentPanel-DydHwT5y.js` (`1.26 kB`, gzip: `0.54 kB`) |

### Why Lazy Loading Helps

With `React.lazy()` and `<Suspense>`, Vite splits `AgentPanel` out of the main application bundle into its own separate chunk (`AgentPanel-DydHwT5y.js`). Regular customers who never visit `/agent` do not download `AgentPanel` code on initial load—the browser fetches that chunk only when an authorized agent navigates to `/agent`. *(In this placeholder stage `AgentPanel` is only `1.26 kB`, while Vite's dynamic-import helper adds ~`0.72 kB` to the main chunk; as agent tools grow in later tasks, keeping them in a lazy chunk keeps the initial customer bundle smaller.)*

---

## Instructions for Capturing Performance Evidence Screenshots (Windows)

### Screenshot 1: Production Build Output (`npm run build`)
1. Open PowerShell in `frontend/`.
2. Run `npm run build` (or `npm.cmd run build`).
3. Ensure the terminal clearly shows both `dist/assets/index-*.js` and the separate `dist/assets/AgentPanel-*.js` chunk.
4. Press `Win + Shift + S` (Snipping Tool) to capture the terminal window.

### Screenshot 2: Browser DevTools Network Tab (Slow 3G)
1. Start the app (`npm run dev` or `npm run preview`) and open it in Chrome or Edge.
2. Press `F12` to open **DevTools** and switch to the **Network** tab.
3. Set the throttling dropdown from **No throttling** to **Slow 3G**.
4. Click the **Clear network log** icon (`🚫`), and filter by **JS**.
5. Load `/` and log in as **Demo Agent** (which opens `/book`) — verify that no `AgentPanel` chunk is downloaded yet.
6. Click **Agent Panel** (`/agent`) in the navigation bar — observe the `AgentPanel` chunk request appearing in the Network waterfall.
7. Press `Win + Shift + S` to capture the Network tab showing the on-demand chunk download.

---

## Original Vite Template Notes

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)
