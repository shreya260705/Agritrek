# AgriTrek - Windows Setup Guide

Follow these steps to get the project running on your Windows machine after extracting the ZIP file.

## Prerequisites
1. **Node.js** (v18 or higher) - For the frontend.
2. **PHP** (v8.1 or higher) & **Composer** - For the backend.
3. **XAMPP** or **Laragon** (optional, but good for local PHP environment).
4. **MongoDB PHP Extension** - Since the project uses MongoDB, you must have the `mongodb` extension enabled in your Windows `php.ini` file.

## 1. Backend Setup (Laravel)
1. Open a terminal (Command Prompt or PowerShell) and navigate to the backend folder:
   ```cmd
   cd agritrek-backend
   ```
2. Install PHP dependencies:
   ```cmd
   composer install
   ```
3. Environment Setup:
   - Copy `.env.example` to `.env` (if `.env` isn't already there).
   - Ensure the MongoDB credentials are correct in the `.env` file:
     ```env
     DB_CONNECTION=mongodb
     DB_URI="mongodb+srv://agritrek_admin:Maan@1313@cluster0.uqkvczc.mongodb.net/?appName=Cluster0"
     DB_DATABASE=agritrek
     ```
4. Generate Application Key:
   ```cmd
   php artisan key:generate
   ```
5. Start the backend server:
   ```cmd
   php artisan serve
   ```
   *(The backend will run at http://127.0.0.1:8000)*

## 2. Frontend Setup (React/Vite)
1. Open a **new** terminal window and navigate to the frontend folder:
   ```cmd
   cd agri-trek-frontend
   ```
2. Install Node dependencies:
   ```cmd
   npm install
   ```
3. Start the frontend development server:
   ```cmd
   npm run dev
   ```
   *(The frontend will run at http://localhost:5173)*

## 3. Usage
- Go to `http://localhost:5173` in your browser.
- **Farmer Login**: rajinder@example.com / Secret123!
- **Admin/SuperAdmin**: admin@agritrek.com / password

## Note on MongoDB for Windows
If you run `php artisan serve` and get an error about `MongoDB\Driver\Manager` not found:
1. Download the MongoDB PHP extension (`php_mongodb.dll`) matching your PHP version from PECL.
2. Place it in your PHP `ext` directory (e.g., `C:\xampp\php\ext`).
3. Add `extension=mongodb` to your `php.ini` file.
4. Restart your terminal / XAMPP.
