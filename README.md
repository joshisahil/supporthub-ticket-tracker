# SupportHub – Support Ticket Tracker

A full-stack support ticket management application built using **FastAPI, React, and MySQL**. SupportHub allows users to register, log in, create support tickets, track ticket status, manage priorities, and monitor their support requests through a dashboard.

## 🚀 Features

### Authentication
- User registration and login.
- Secure password hashing using Argon2.
- JWT-based authentication.
- Protected API endpoints.
- Automatic token authentication for frontend API requests.

### Ticket Management
- Create support tickets.
- View personal support tickets.
- View individual ticket details.
- Update ticket status and priority.
- Delete support tickets.
- Search tickets by title.

### Ticket Filtering
- Filter by status.
- Filter by priority.
- Filter by category.

### Dashboard
- Total ticket count.
- Open tickets.
- In-progress tickets.
- Resolved tickets.
- Closed tickets.

### Status History
- Track ticket status changes.
- Record previous and new status.
- View status change timestamps.

## 🛠️ Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React 19, Vite, JavaScript |
| Styling | CSS |
| API Communication | Axios |
| Routing | React Router |
| Icons | Lucide React |
| Backend | Python, FastAPI |
| ORM | SQLAlchemy |
| Validation | Pydantic |
| Authentication | JWT, Argon2 |
| Database | MySQL |
| Database Driver | PyMySQL |
| API Documentation | Swagger UI |

## 📁 Project Structure

```text
supporthub-ticket-tracker/
│
├── backend/
│   ├── app/
│   │   ├── auth_utils.py
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   └── create_tables.py
│   │
│   ├── create_tables.py
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   │
│   ├── package.json
│   └── index.html
│
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

- Python 3.11 or later
- Node.js and npm
- MySQL Server
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/joshisahil/supporthub-ticket-tracker.git
```

Navigate to the project:

```bash
cd supporthub-ticket-tracker
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate it on Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
python -m pip install -r requirements.txt
```

### 3. Database Configuration

Create a MySQL database:

```sql
CREATE DATABASE supporthub;
```

Create a `.env` file inside the `backend` directory using `.env.example` as a reference.

Configure your database credentials and JWT secret:

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=supporthub
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password

JWT_SECRET_KEY=your_secret_key
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

Replace the example values with your actual local MySQL credentials and a secure JWT secret.

**Important:** Never upload your actual `.env` file or database credentials to GitHub.

### 4. Create Database Tables

From the backend directory, run:

```bash
python create_tables.py
```

This initializes the database tables.

### 5. Start the Backend Server

From the backend directory:

```bash
python -m uvicorn app.main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

Swagger API Documentation:

```text
http://127.0.0.1:8000/docs
```

### 6. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## 📡 API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Login and generate JWT |
| GET | `/auth/me` | Get logged-in user |

### Ticket Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/tickets` | Create a ticket |
| GET | `/tickets` | Get user's tickets |
| GET | `/tickets/{ticket_id}` | Get ticket details |
| PUT | `/tickets/{ticket_id}` | Update ticket |
| DELETE | `/tickets/{ticket_id}` | Delete ticket |
| GET | `/tickets/{ticket_id}/history` | Get ticket status history |

### Dashboard

| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard/stats` | Get ticket statistics |

### System

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API welcome message |
| GET | `/health` | Health check |
| GET | `/db-check` | Database connection check |

**Authentication:** Protected endpoints require a valid JWT Bearer token.

## 📊 Ticket Status and Priority

### Ticket Status
- Open
- In Progress
- Resolved
- Closed

### Ticket Priority
- Low
- Medium
- High

### Ticket Categories
- Technical Support
- Billing
- Account
- General
- Other

## 🔐 Security

- Passwords are hashed using Argon2.
- JWT tokens are used for authentication.
- Protected endpoints validate authenticated users.
- Users can access and manage only their own tickets.
- Database credentials and JWT secrets are maintained through environment variables.

## 👨‍💻 Developer

**Sahil Joshi**

GitHub: https://github.com/joshisahil

Project Repository:

https://github.com/joshisahil/supporthub-ticket-tracker

---

**SupportHub – Support Ticket Tracker**

Built using FastAPI, React, and MySQL.