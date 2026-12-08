# API Sentinel
### API Monitoring, Health Tracking & Incident Management Platform

API Sentinel is a full-stack API monitoring platform designed to track endpoint availability, measure response times, identify failures, maintain monitoring history, and manage incidents through a centralized dashboard.

It provides a practical way to monitor public APIs and understand their reliability through manual health checks and analytics.

## Features

- **User Authentication:** Secure registration and login using JWT authentication.
- **Endpoint Management:** Add, edit, delete, activate, and deactivate API endpoints.
- **API Health Monitoring:** Perform HTTP checks against registered endpoints.
- **Response Time Tracking:** Measure and record API response times.
- **Failure Detection:** Identify unsuccessful requests and HTTP errors.
- **Monitoring History:** Maintain records of successful and failed checks.
- **Incident Management:** Generate and track incidents when monitoring failures occur.
- **Analytics Dashboard:** Visualize endpoint statistics, uptime, check counts, and response times.
- **Search and Filtering:** Review monitoring records efficiently.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Backend | Python, FastAPI |
| Database | PostgreSQL, SQLAlchemy |
| Authentication | JWT |
| API Requests | HTTPX |
| Background Scheduling | APScheduler |
| Deployment | Vercel |
| Database Hosting | Neon PostgreSQL |

## System Architecture

```text
                 API SENTINEL
                      |
          +-----------+-----------+
          |                       |
       Frontend                 Backend
          |                       |
    React + TypeScript          FastAPI
          |                       |
    Dashboard UI          Authentication
                          Endpoint Management
                          Monitoring Engine
                          Incident Management
                          Analytics APIs
                                  |
                             PostgreSQL
                              (Neon)
```

## Core Workflow

1. A user registers and logs into the platform.
2. The user registers public API endpoints.
3. API Sentinel sends HTTP GET requests to the endpoints.
4. The monitoring engine records HTTP status codes, response times, and errors.
5. Failed checks are processed by the incident management system.
6. Monitoring records are available through the History section.
7. Analytics provide an overview of endpoint performance and reliability.

## Live Deployment

- **Frontend:** https://api-sentinel-iota.vercel.app/
- **Backend API:** https://api-sentinel-backend-lemon.vercel.app/
- **API Documentation:** https://api-sentinel-backend-lemon.vercel.app/docs

## Local Installation

### Prerequisites

- Python 3.11+
- Node.js and npm
- PostgreSQL or SQLite for local development
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/sanvi11-hub/api-sentinel.git
cd api-sentinel
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
```

Activate the environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure the required environment variables for database connectivity and JWT authentication.

Start the backend:

```bash
uvicorn app.main:app --reload
```

Backend: `http://127.0.0.1:8000`

API documentation: `http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a frontend environment file:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Frontend: `http://localhost:5173`

## Security

- JWT-based authentication.
- User-specific endpoint access.
- Environment-based configuration for secrets.
- Public destination validation to restrict requests to private network addresses.
- HTTP request timeouts.

Never commit database credentials, JWT secrets, or environment files to GitHub.

## Production Notes

The production deployment supports authenticated endpoint management, manual API checks, monitoring history, incident processing, and analytics.

Automatic recurring monitoring is currently disabled in the serverless deployment because a continuously running background scheduler requires a separate execution environment.

## Developer

**Sanvi Pandey**

CSE (Data Science) | VIT Pune

GitHub: https://github.com/sanvi11-hub

---

Developed as a practical exploration of API reliability monitoring, backend engineering, and full-stack development.