# NotifyPro: Role-Based Notification System

A premium, real-time notification system built with FastAPI and React. This system allows administrators to broadcast notifications to specific user roles or the entire organization with live updates via WebSockets.

## ✨ Features

- **Role-Based Targeting**: Admins can send notifications to specific roles (Manager, Editor, etc.) or "All Users".
- **Real-Time Delivery**: Instant notification delivery using WebSockets.
- **Unread Tracking**: Persistent unread counts and read/unread status per user.
- **Glassmorphism UI**: A stunning, modern interface built with premium aesthetics in mind.
- **Pre-seeded Environment**: No login required; quickly switch between 6 pre-seeded users to test various roles.
- **Interactive Admin Panel**: Dynamic audience selection with a horizontal role selector.

## 🚀 Tech Stack

### Backend
- **FastAPI**: High-performance Python framework for building APIs.
- **SQLAlchemy**: Powerful ORM for database management.
- **SQLite**: Lightweight relational database.
- **WebSockets**: Real-time bidirectional communication.

### Frontend
- **React (Vite)**: Modern frontend library and build tool.
- **Framer Motion**: Smooth, high-performance animations.
- **Lucide React**: Beautiful, consistent icon set.
- **Vanilla CSS**: Custom design system with glassmorphism and modern layouts.

## 🛠️ Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js 16+
- npm or yarn

### 1. Backend Setup
1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the FastAPI server:
   ```bash
   uvicorn main:app --reload
   ```
   The backend will be running at `http://localhost:8000`.

### 2. Frontend Setup
1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   The frontend will be running at `http://localhost:5173`.

## 🧠 Design Decisions & Assumptions

- **Pre-seeded Users**: To simplify the demonstration, the system auto-seeds 6 users (Admin, Manager, Editor, Viewer, and two Support roles). This avoids the need for a complex authentication flow while still demonstrating role-based logic.
- **Notification Persistence**: Instead of a simple broadcast, the system generates individual `NotificationStatus` records for every target user. This ensures that "Read" status is tracked uniquely for every user, even if they share the same role.
- **Connection Mapping**: The WebSocket `ConnectionManager` maps active connections directly to `user_id`s. This allows the backend to be surgical in its delivery, only sending data to the specific users who need to see it.
- **Glassmorphism Aesthetic**: The choice of glassmorphism was made to provide a "premium" feel. This includes backdrop blurs, subtle borders, and smooth transitions that make the app feel alive.
- **Horizontal Scrolling Selector**: In the Admin Panel, roles are displayed in a single-line horizontal scroll. This keeps the interface compact while accommodating any number of roles. Scrollbars are hidden for a cleaner look.

## 📂 Project Structure

```text
├── backend/
│   ├── main.py            # FastAPI application and WebSocket logic
│   ├── database.py        # SQLAlchemy models and configuration
│   └── requirements.txt   # Python dependencies
└── frontend/
    ├── src/
    │   ├── components/    # Reusable UI components
    │   ├── context/       # State management (User/Notification contexts)
    │   ├── index.css      # Custom design system and animations
    │   └── App.jsx        # Main application layout
    └── package.json       # Frontend dependencies
```

Built with ❤️ by Antigravity.
