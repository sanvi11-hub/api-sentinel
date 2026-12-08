# API Sentinel
### API Monitoring & Incident Management Platform

API Sentinel is a full-stack API monitoring and incident management platform designed to monitor endpoint availability, track response behaviour, detect failures, and manage service incidents through a centralized dashboard.

It provides endpoint management, automated health-check scheduling in local deployments, incident tracking, and analytics to help developers understand and monitor API reliability.

---

## Key Features

- **Endpoint Management:** Register, update, enable, disable, and manage API endpoints.
- **Health Monitoring:** Perform manual API health checks and track HTTP response statuses.
- **Automated Monitoring:** Schedule periodic endpoint checks in supported deployments.
- **Incident Management:** Automatically create incidents when monitored endpoints fail.
- **Incident Resolution:** Track failures and automatically resolve incidents when services recover.
- **Analytics Dashboard:** Visualize monitoring activity, endpoint health, and performance trends.
- **Monitoring History:** Review previous health checks and endpoint activity.
- **Authentication:** Secure user registration and login using JWT-based authentication.
- **REST API:** Backend API with interactive Swagger documentation.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Icons | Lucide React |
| HTTP Client | Axios |
| Backend | Python, FastAPI |
| Database ORM | SQLAlchemy |
| Database | SQLite / PostgreSQL |
| Authentication | JWT |
| Password Security | pwdlib |
| HTTP Monitoring | HTTPX |
| Task Scheduling | APScheduler |
| Deployment | Vercel |
| Database Hosting | Neon PostgreSQL |

---

## System Architecture

```text
                  API SENTINEL
                       |
          +------------+------------+
          |                         |
      FRONTEND                   BACKEND
          |                         |
   React + TypeScript             FastAPI
          |                         |
     Dashboard UI              REST API Routes
          |                         |
          |              +----------+----------+
          |              |          |          |
          |           Auth      Monitoring  Incidents
          |              |          |          |
          |              +----------+----------+
          |                         |
          |                    SQLAlchemy
          |                         |
          |                 PostgreSQL / SQLite
          |                         |
          +-------------------------+
```

---

## Project Structure

```text
api-sentinel/
│
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── utils/
│   │   ├── database.py
│   │   └── main.py
│   │
│   ├── index.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── lib/
│   ├── package.json
│   └── vite.config.ts
│
├── docs/
├── screenshots/
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites

- Python 3.11+
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/sanvi11-hub/api-sentinel.git
cd api-sentinel
```

### 2. Set Up the Backend

```bash
cd backend

python -m venv venv
```

Activate the virtual environment.

**Windows:**

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure the environment variables:

```powershell
$env:JWT_SECRET_KEY="your-secure-secret"
$env:ENABLE_SCHEDULER="true"
```

Start the backend:

```bash
uvicorn app.main:app --reload
```

Backend runs locally at:

`http://127.0.0.1:8000`

### 3. Set Up the Frontend

Open another terminal:

```bash
cd frontend

npm install
```

Start the development server:

```bash
npm run dev
```

Frontend runs locally at:

`http://localhost:5173`

---

## Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | Database connection string. Defaults to local SQLite when unset. |
| `JWT_SECRET_KEY` | Secret key used for JWT authentication. |
| `ENABLE_SCHEDULER` | Controls whether the background monitoring scheduler starts. |

For local development, SQLite is used by default.

For production deployment, PostgreSQL can be configured using `DATABASE_URL`.

**Security:** Never commit database credentials, JWT secrets, or `.env` files to GitHub.

---

## API Documentation

FastAPI provides interactive API documentation through Swagger UI.

When running locally:

- Swagger UI: `http://127.0.0.1:8000/docs`
- ReDoc: `http://127.0.0.1:8000/redoc`
- Health Check: `http://127.0.0.1:8000/health`

The API includes functionality for:

- Authentication
- Endpoint Management
- API Monitoring
- Incident Management
- Analytics

---

## Deployment

The application uses separate deployments for its frontend and backend.

| Component | Deployment |
|---|---|
| Frontend | Vercel |
| Backend | Vercel |
| PostgreSQL Database | Neon |

The backend uses a serverless deployment configuration.

**Note:** Continuous background scheduling requires a persistent process. The scheduler is disabled in the Vercel deployment; manual monitoring remains available. A separate scheduling mechanism is needed for recurring production checks.

---

## Future Improvements

- Real-time monitoring updates.
- Advanced response-time analytics.
- Notification and alert integrations.
- Configurable monitoring intervals.
- Historical uptime reporting.
- Improved incident investigation tools.
- Production-ready scheduled monitoring.

---

## Author

**Sanvi Pandey**

Computer Science & Engineering (Data Science)

GitHub: [@sanvi11-hub](https://github.com/sanvi11-hub)

---

## License

This project is developed as a software engineering project. Licensing details can be added when a license is selected.