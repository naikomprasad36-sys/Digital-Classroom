# Smart College Learning & Management System

A clean, beginner-friendly MERN stack foundation built for a 5-member team.

## Folder Structure

```text
Smart-College-System/
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       │   ├── DashboardLayout.jsx   # Shared Sidebar + Top Navbar
│       │   ├── ProtectedRoute.jsx    # Role-based access check
│       │   └── PlaceholderPage.jsx   # Placeholder for future modules
│       ├── context/
│       │   └── AuthContext.jsx       # Login state + Demo auth
│       ├── pages/
│       │   ├── Login.jsx
│       │   ├── Unauthorized.jsx
│       │   ├── NotFound.jsx
│       │   ├── student/              # StudentDashboard, Attendance, Quiz, VideoLectures, Notifications
│       │   ├── teacher/              # TeacherDashboard, Attendance, Quiz, VideoLectures, Notices
│       │   └── admin/                # AdminDashboard, Notices
│       ├── services/
│       │   └── api.js                # Axios client (auto sends JWT token)
│       ├── App.jsx                   # All routes in one place
│       ├── index.css
│       └── main.jsx
│
├── backend/
│   ├── config/
│   │   └── db.js                     # MongoDB connection
│   ├── controllers/                  # authController, studentController, teacherController, adminController
│   ├── middleware/                   # authMiddleware.js, errorMiddleware.js
│   ├── models/                       # Add Mongoose models here
│   ├── routes/                       # authRoutes, studentRoutes, teacherRoutes, adminRoutes
│   ├── uploads/                      # Video / file uploads
│   ├── server.js                     # Express app entry point
│   ├── package.json
│   └── .env.example
└── README.md
```

## How to Run

### 1. Start Backend
```bash
cd Smart-College-System/backend
npm install
npm run dev
```
Runs at `http://localhost:5000` (Health check: `http://localhost:5000/api/health`)

### 2. Start Frontend
```bash
cd Smart-College-System/frontend
npm install
npm run dev
```
Runs at `http://localhost:5173`

### Demo Login Accounts
Select role on `/login` and use:
- **Student**: `student@college.edu` / `password123`
- **Teacher**: `teacher@college.edu` / `password123`
- **Admin**: `admin@college.edu` / `password123`

## Team Work Split (5 Members)

- **M1 (Quiz)**: `pages/student/StudentQuiz.jsx`, `pages/teacher/TeacherQuiz.jsx` + Backend Quiz model/controller/routes
- **M2 (Login & Basic Backend)**: `context/AuthContext.jsx`, `pages/Login.jsx` + Backend `User` model, `authController.js`, `authMiddleware.js`
- **M3 (Attendance)**: `pages/student/StudentAttendance.jsx`, `pages/teacher/TeacherAttendance.jsx` + Backend Attendance model/controller/routes
- **M4 (Video Lectures)**: `pages/student/StudentVideoLectures.jsx`, `pages/teacher/TeacherVideoLectures.jsx` + Backend Video model/upload/routes
- **M5 (Notices & Scheduled Notifications)**: `pages/admin/AdminNotices.jsx`, `pages/teacher/TeacherNotices.jsx`, `pages/student/StudentNotifications.jsx` + Backend Notice/Notification models & scheduler
