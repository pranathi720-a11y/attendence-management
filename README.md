# Student Attendance Tracker (MERN Stack)

A complete MERN (MongoDB, Express.js, React, Node.js) Stack Attendance Management System designed for college mini-projects. In this version, **students register and login to manage their own attendance records**, view personal statistics, and look up classmate directories. Features a premium glassmorphic dark-theme design.

---

## Project Features

1. **Student Registration & Login**
   - Hashed password credentials using `bcryptjs`.
   - JWT tokens generated upon secure email login.
   - Simplified email validation regex (`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`) to support all email domains (including college extensions and subdomains) without errors.

2. **Personal Dashboard**
   - Summary cards displaying Total Days Logged, Days Present, Days Absent, and My Attendance Rate (%).
   - Interactive SVG progress circles showing compliance with college requirements (e.g. green for >=75%, red if warning).
   - 7-day attendance timeline graphs built in pure, animated CSS.

3. **Attendance Ledger**
   - Datepicker form to self-mark attendance status (Present / Absent) for today or past days.
   - History logs detailing all marked records.
   - Edit operations (load dates into the selector form) and delete controls to clear specific log dates.

4. **Classmate Directory & Profile**
   - Class Directory page: View a list of registered classmates, their Student IDs, departments, and years.
   - My Profile page: Edit personal information, change passwords, or delete your student profile (which cascades and deletes all related daily logs).

---

## Project Structure

```
attendance-management/
├── backend/                             # Express Server + Mongoose Models
│   ├── config/
│   │   └── db.js                        # MongoDB Mongoose Connection
│   ├── controllers/
│   │   ├── authController.js            # Student registrations & JWT logins
│   │   ├── studentController.js         # Profile edits & classmates directories
│   │   └── attendanceController.js      # Personal marking & metrics calculations
│   ├── middleware/
│   │   ├── authMiddleware.js            # Token decoding & session injector
│   │   └── errorMiddleware.js           # Cast, validation & duplicate handler
│   ├── models/
│   │   ├── Student.js                   # Student details schema + bcrypt pre-save
│   │   └── Attendance.js                # Personal daily logs schema
│   ├── routes/
│   │   ├── authRoutes.js                # Auth endpoints (/api/auth)
│   │   ├── studentRoutes.js             # Profile endpoints (/api/students)
│   │   └── attendanceRoutes.js          # Logs endpoints (/api/attendance)
│   ├── .env                             # Port, MongoDB URI & JWT key
│   ├── server.js                        # Express server mounter
│   ├── package.json                     # Scripts & backend package dependencies
│   └── attendance_postman_collection.json # API endpoints collection file
│
└── frontend/                            # Vite + React Client
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx               # Header logo, logout & student ID display
    │   │   ├── Sidebar.jsx              # Navigation links
    │   │   ├── DashboardCard.jsx        # Stats dashboard metrics wrapper
    │   │   └── ProtectedRoute.jsx       # Auth verification router gate
    │   ├── pages/
    │   │   ├── Login.jsx                # Log in interface
    │   │   ├── Register.jsx             # Register credentials form
    │   │   ├── Dashboard.jsx            # Personal statistics & 7-day timeline
    │   │   ├── Profile.jsx              # Manage profile data or delete profile
    │   │   └── AttendanceManagement.jsx # Self-mark daily logs and history lists
    │   ├── services/
    │   │   └── api.js                   # Axios setup with JWT header injection
    │   ├── App.jsx                      # Navigation routes mounter
    │   ├── index.css                    # Premium glassmorphic style system
    │   └── main.jsx                     # Entry mounter
    ├── index.html                       # Document container
    ├── vite.config.js                   # Vite config
    └── package.json                     # Frontend scripts and react dependencies
```

---

## Detailed Step-by-Step Installation Setup

### Prerequisites
- Install **Node.js** (v18 or higher recommended)
- Install and run **MongoDB Community Server** locally, or set up a free cluster on **MongoDB Atlas**.

### Step 1: Clone the Project
Save the project folder on your system and open a terminal inside it.

### Step 2: Set up the Backend
1. Open a terminal and navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Install backend libraries:
   ```bash
   npm install
   ```
3. Open the `.env` file and adjust settings if necessary:
   - Make sure `MONGODB_URI` points to a running instance (local `mongodb://127.0.0.1:27017/attendance_db` is preset).
   - Change the `JWT_SECRET` key to secure your tokens.
4. Run the backend server in developer watch mode (runs on port 5000):
   ```bash
   npm run dev
   ```

### Step 3: Set up the Frontend
1. Open a new terminal window or tab, and navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install frontend packages:
   ```bash
   npm install
   ```
3. Run the development server (runs on port 5173 by default):
   ```bash
   npm run dev
   ```
4. Open the browser and visit `http://localhost:5173`.

---

## Testing APIs with Postman

1. Open Postman.
2. Click **Import** in the upper left.
3. Drag and drop the file `backend/attendance_postman_collection.json` located inside your project folder.
4. The API endpoints will populate under a folder named **Student Attendance Management System API**.
5. **Auto JWT Setting**: A test script is embedded in the **Login Student** request. On a successful login, Postman automatically saves the JWT token to an environment variable named `jwt_token`. All subsequent requests will automatically load this token in their headers, allowing you to test protected endpoints directly!

---

## Deployment Guide

When your college project is ready for showcase, you can deploy it to web hosts like Render, Vercel, or Heroku.

### Option A: Unified Build (Single Host Deployment, e.g. on Render)
For simple deployments, we can configure our Node.js server to host both the REST API and the React frontend static pages:
1. In the `frontend/` directory, create a production bundle:
   ```bash
   npm run build
   ```
   This will generate a static folder called `dist/` inside the `frontend/` folder.
2. Move or copy the entire `dist/` directory into the `backend/` directory.
3. In `backend/server.js`, configure Express to serve the static frontend bundle:
   ```javascript
   const path = require('path');
   // ... other imports
   
   // Serve frontend build static files
   app.use(express.static(path.join(__dirname, 'dist')));
   
   // Return index.html on any unknown route (for React router)
   app.get('*', (req, res) => {
     res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
   });
   ```
4. Deploy the backend folder to [Render](https://render.com) or [Heroku](https://heroku.com) as a Web Service. Set the environment variables in the host dashboard.

### Option B: Split Host (Separate Frontend and Backend Services)
Deploy the server and client separately:
- **Backend (Render/Railway)**: Deploy the `backend/` directory. Remember to whitelist your frontend URL in the backend's CORS settings in `backend/server.js`.
- **Frontend (Vercel/Netlify)**: Deploy the `frontend/` directory. Ensure you point `frontend/src/services/api.js` to your deployed backend domain instead of `localhost:5000`.
