# Military Asset Management System (MAMS)

A full-stack web application for managing military assets (vehicles, weapons, ammunition, equipment) across multiple bases with role-based access control.

---

## Tech Stack

| Layer     | Technology                  |
|-----------|-----------------------------|
| Frontend  | React 18, React Router v6, Recharts, Axios |
| Backend   | Node.js, Express.js         |
| Database  | MongoDB (Mongoose ODM)      |
| Auth      | JWT (JSON Web Tokens) + bcryptjs |

---

## Project Structure

```
military-asset-management/
├── backend/
│   ├── index.js              # Express server entry
│   ├── seed.js               # Demo user seeder
│   ├── .env.example          # Environment variables template
│   ├── models/
│   │   ├── user.js
│   │   ├── asset.js
│   │   ├── purchase.js
│   │   ├── transfer.js
│   │   └── assignment.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── purchases.js
│   │   ├── transfers.js
│   │   └── assignments.js
│   └── middleware/
│       └── auth.js           # JWT verify + RBAC
└── frontend/
    ├── public/index.html
    └── src/
        ├── App.js
        ├── App.css
        ├── api.js            # Axios instance
        ├── index.js
        ├── context/
        │   └── AuthContext.js
        ├── components/
        │   └── Navbar.js
        └── pages/
            ├── Login.js
            ├── Dashboard.js
            ├── Purchases.js
            ├── Transfers.js
            └── Assignments.js
```

---

## Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB running locally (or MongoDB Atlas URI)

### 1. Backend Setup

```bash
cd backend
cp .env.example .env        # Edit MONGO_URI and JWT_SECRET
npm install
node seed.js                # Create demo users
npm run dev                 # Start backend on port 5000
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm start                   # Start React app on port 3000
```

---

## Login Credentials

| Role              | Username    | Password  | Base         |
|-------------------|-------------|-----------|--------------|
| Admin             | admin       | admin123  | All bases    |
| Base Commander    | commander1  | cmd123    | Alpha Base   |
| Base Commander    | commander2  | cmd123    | Bravo Base   |
| Logistics Officer | logistics1  | log123    | All bases    |

---

## API Endpoints

| Method | Endpoint                  | Role Required              | Description              |
|--------|---------------------------|----------------------------|--------------------------|
| POST   | /api/auth/login           | Public                     | Login                    |
| POST   | /api/auth/register        | Public                     | Register user            |
| GET    | /api/dashboard            | All authenticated          | Dashboard summary        |
| GET    | /api/purchases            | All authenticated          | List purchases           |
| POST   | /api/purchases            | Admin, Logistics Officer   | Record purchase          |
| GET    | /api/transfers            | All authenticated          | List transfers           |
| POST   | /api/transfers            | Admin, Logistics Officer   | Create transfer          |
| GET    | /api/assignments          | All authenticated          | List assignments         |
| POST   | /api/assignments          | Admin, Base Commander      | Create assignment        |
| PATCH  | /api/assignments/:id      | Admin, Base Commander      | Update assignment status |

---

## RBAC Summary

| Feature            | Admin | Base Commander | Logistics Officer |
|--------------------|-------|----------------|-------------------|
| View Dashboard     | ✅    | ✅ (own base)  | ✅                |
| Record Purchases   | ✅    | ❌             | ✅                |
| Create Transfers   | ✅    | ❌             | ✅                |
| Create Assignments | ✅    | ✅ (own base)  | ❌                |
| Update Status      | ✅    | ✅             | ❌                |

---

## Deployment

- **Backend**: Deploy to [Render](https://render.com) — set env vars in dashboard
- **Frontend**: Deploy to [Vercel](https://vercel.com) or [Netlify](https://netlify.com)
  - Set `REACT_APP_API_URL` to your backend URL
  - Update `proxy` in `frontend/package.json` accordingly
