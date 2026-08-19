# 🌾 AgriTrek — Smart Agriculture, GIS Intelligence & Scheme Management Platform

[![Framework - Laravel 11](https://img.shields.io/badge/Backend-Laravel%2011-FF2D20?style=for-the-badge&logo=laravel&logoColor=white)](https://laravel.com)
[![Frontend - React 18](https://img.shields.io/badge/Frontend-React%2018-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Build - Vite](https://img.shields.io/badge/Bundler-Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![AI Integration - Google Gemini](https://img.shields.io/badge/AI-Google%20Gemini-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev)
[![License - MIT](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](#license)

**AgriTrek** is an enterprise-grade full-stack digital agriculture platform designed to empower farmers, digitize land records using GIS spatial intelligence, eliminate fraudulent subsidy claims via AI boundary detection, and streamline government agricultural scheme distribution.

---

## 🚀 Key Modules & Highlights

### 👨‍🌾 Farmer Portal
- **Interactive Land Management**: Multi-step wizard to register farmland with precision geolocation markers.
- **GIS Land Boundary Mapping**: Real-time map integration powered by Leaflet & custom boundary overlays.
- **Government Schemes & Benefits**: Direct access to welfare schemes, eligibility auto-checking, and digital application tracking.
- **AgriBot AI Assistant**: Conversational AI powered by Google Gemini for crop diagnostics, soil health guidance, and scheme Q&A.
- **Drone Monitoring**: High-resolution aerial land inspection & NDVI crop health imagery.

### 🛡️ Super Admin & Authority Control Center
- **Land Verification Hub**: AI-assisted parcel verification with automated cross-referencing against official survey records.
- **Fraud Detection Engine**: Algorithmic flag detection for overlapping boundary claims, duplicate beneficiary identities, and invalid documentation.
- **AI Cluster Analytics**: Spatial density analysis of agricultural land plots and beneficiary distribution.
- **Scheme Approval Workflow**: Multi-tier application review, approval letter PDF generation, and automated email notifications.
- **Platform Analytics & System Activity**: Live monitoring of system logs, user activity, and field inspection metrics.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Frontend Framework** | React 18, Vite |
| **Styling & UI** | Vanilla CSS3, Lucide Icons, Glassmorphism Design System |
| **State & Navigation** | React Router v6, Context API (Auth & Theme) |
| **Spatial / Maps** | Leaflet.js, OpenStreetMap, Custom GIS Canvas Layer |
| **Backend Framework** | Laravel 11 (PHP 8.2+) |
| **Authentication** | Laravel Sanctum API Tokens, Role-Based Access Control (RBAC) |
| **Database** | MySQL / PostgreSQL |
| **AI & ML** | Google Gemini AI API, Python Boundary Detection Utility |
| **PDF & Mail** | DomPDF / Blade Templating, Laravel Mailables (SMTP) |

---

## 📊 System Architecture & Data Flow

```mermaid
graph TD
    User([Farmer / Admin User]) -->|HTTPS / REST API| Frontend[React 18 + Vite SPA]
    
    subgraph Frontend Architecture
        Frontend -->|State / Context| AuthContext[Auth & Role Manager]
        Frontend -->|Maps / Geolocation| LeafletGIS[Interactive GIS Module]
        Frontend -->|HTTP Requests| AxiosAPI[Axios API Client]
    end

    AxiosAPI -->|Bearer Token API Calls| Backend[Laravel 11 REST API]

    subgraph Backend Architecture
        Backend -->|Middleware| RBAC[CheckRole Middleware]
        RBAC --> Controllers[API Controllers]
        Controllers -->|Data Storage| DB[(MySQL Database)]
        Controllers -->|AI Queries| GeminiAPI[Google Gemini AI Engine]
        Controllers -->|Computer Vision| BoundaryPy[Python Boundary Detector]
        Controllers -->|Notifications| Mailer[Laravel SMTP Mailer]
    end
```

---

## 📂 Repository Structure

```
Agritrek/
├── agri-trek-frontend/             # React SPA Frontend
│   ├── public/                     # Static icons & assets
│   └── src/
│       ├── assets/                 # App imagery & graphics
│       ├── components/             # Reusable UI components
│       │   ├── auth/               # Auth protection wrappers & modals
│       │   ├── drone/              # Drone inspection & gallery viewers
│       │   ├── gis/                # Interactive Leaflet GIS maps & modals
│       │   ├── landing/            # Public landing page sections
│       │   └── ui/                 # Document uploader & custom widgets
│       ├── context/                # Auth & Theme React contexts
│       ├── hooks/                  # Custom React hooks (useCachedFetch, etc.)
│       ├── layouts/                # Admin, Farmer & SuperAdmin layout wrappers
│       ├── pages/                  # Route views (Auth, Farmer, SuperAdmin)
│       └── services/               # Axios API client setup
│
└── agritrek-backend/               # Laravel 11 REST API Backend
    ├── app/
    │   ├── Helpers/                # System activity loggers
    │   ├── Http/
    │   │   ├── Controllers/        # API Endpoints (Auth, Land, Schemes, AI, etc.)
    │   │   └── Middleware/         # RBAC authentication middleware
    │   ├── Models/                 # Eloquent ORM Models (Land, Scheme, User, etc.)
    │   └── Services/               # Fraud detection & Python AI boundary script
    ├── config/                     # Application configurations (CORS, Sanctum, DB)
    ├── database/                   # Migrations & Seeders (SchemeSeeder, DemoDataSeeder)
    ├── resources/views/            # Email blade templates & PDF approval letters
    └── routes/                     # API endpoint definitions (`api.php`)
```

---

## ⚡ Getting Started

### Prerequisites
- **Node.js**: v18.0 or higher
- **PHP**: v8.2 or higher
- **Composer**: v2.0 or higher
- **Database**: MySQL 8.0+ or PostgreSQL

---

### 1️⃣ Backend Setup (`agritrek-backend`)

1. Navigate to the backend directory:
   ```bash
   cd agritrek-backend
   ```

2. Install PHP dependencies:
   ```bash
   composer install
   ```

3. Environment Configuration:
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

4. Configure your database connection in `.env`:
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=agritrek_db
   DB_USERNAME=root
   DB_PASSWORD=

   GEMINI_API_KEY=your_google_gemini_api_key
   ```

5. Run Migrations & Database Seeders:
   ```bash
   php artisan migrate --seed
   ```

6. Start the Laravel development server:
   ```bash
   php artisan serve
   ```
   The backend API will be available at `http://127.0.0.1:8000`.

---

### 2️⃣ Frontend Setup (`agri-trek-frontend`)

1. Navigate to the frontend directory:
   ```bash
   cd agri-trek-frontend
   ```

2. Install Node.js packages:
   ```bash
   npm install
   ```

3. Configure environment variables (optional):
   Create `.env.local` if custom backend URL is needed:
   ```env
   VITE_API_BASE_URL=http://127.0.0.1:8000/api
   ```

4. Launch the Vite development server:
   ```bash
   npm run dev
   ```
   Open your browser at `http://localhost:5173`.

---

## 📡 Core API Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register new farmer account | Public |
| `POST` | `/api/auth/login` | Authenticate user & issue Sanctum token | Public |
| `GET` | `/api/user/profile` | Retrieve logged-in user profile | Authenticated |
| `GET` | `/api/lands` | List registered land parcels | Farmer / Admin |
| `POST` | `/api/lands` | Submit new land record with GIS points | Farmer |
| `GET` | `/api/schemes` | Fetch active government schemes | Public / Farmer |
| `POST` | `/api/schemes/{id}/apply` | Apply for welfare scheme | Farmer |
| `POST` | `/api/agribot/chat` | Send prompt to Gemini AI assistant | Authenticated |
| `GET` | `/api/admin/fraud-alerts` | Retrieve flagged boundary/claim alerts | Super Admin |
| `POST` | `/api/admin/schemes/approve` | Approve application & trigger email PDF | Super Admin |

---

## 📜 License

This project is open-source and available under the [MIT License](LICENSE).

---

<p center="align">
  Crafted with ❤️ for Sustainable Agriculture & Digital Empowerment.
</p>
