import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import UnauthorizedPage from './pages/auth/UnauthorizedPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import EmailSentPage from './pages/auth/EmailSentPage';
import InvalidLinkPage from './pages/auth/InvalidLinkPage';
import ResetSuccessPage from './pages/auth/ResetSuccessPage';
import UpdatePasswordPage from './pages/auth/UpdatePasswordPage';
import VerifyEmailPage from './pages/auth/VerifyEmailPage';
import RoleProtectedRoute from './components/auth/RoleProtectedRoute';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';

import FarmerDashboard from './pages/dashboard/FarmerDashboard';
import FarmerLayout from './layouts/FarmerLayout';
import LandManagementPage from './pages/farmer/LandManagementPage';
import AddLandPage from './pages/farmer/AddLandPage';
import SchemesPage from './pages/farmer/SchemesPage';
import ApplicationTrackingPage from './pages/farmer/ApplicationTrackingPage';
import MyBenefitsPage from './pages/farmer/MyBenefitsPage';
import FarmerProfilePage from './pages/farmer/FarmerProfilePage';
import AgriBotPage from './pages/farmer/AgriBotPage';
import DroneMonitoringPage from './pages/farmer/DroneMonitoringPage';
import GisIntelligencePage from './pages/farmer/GisIntelligencePage';
import AdminDashboard from './pages/dashboard/AdminDashboard';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import AdminLayout from './layouts/AdminLayout';
import SuperAdminDashboardPage from './pages/super-admin/DashboardPage';
import SuperAdminFarmerManagementPage from './pages/super-admin/FarmerManagementPage';
import AiClusterAnalyticsPage from './pages/super-admin/AiClusterAnalyticsPage';
import SuperAdminDroneMonitoringPage from './pages/super-admin/DroneMonitoringPage';
import FraudDetectionPage from './pages/super-admin/FraudDetectionPage';
import SystemActivityPage from './pages/super-admin/SystemActivityPage';
import NotificationCenterPage from './pages/super-admin/NotificationCenterPage';
import ReportsInsightsPage from './pages/super-admin/ReportsInsightsPage';
import PlatformSettingsPage from './pages/super-admin/PlatformSettingsPage';
import LandVerificationPage from './pages/super-admin/LandVerificationPage';
import SchemeApprovalPage from './pages/super-admin/SchemeApprovalPage';
import BeneficiaryManagementPage from './pages/super-admin/BeneficiaryManagementPage';
function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <ToastContainer position="top-right" autoClose={3000} theme="colored" />
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/email-sent" element={<EmailSentPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/invalid-link" element={<InvalidLinkPage />} />
            <Route path="/reset-success" element={<ResetSuccessPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />

            {/* Farmer Routes */}
            <Route element={<RoleProtectedRoute allowedRoles={['farmer']} />}>
              <Route element={<FarmerLayout />}>
                <Route path="/dashboard" element={<FarmerDashboard />} />
                <Route path="/dashboard/land" element={<LandManagementPage />} />
                <Route path="/dashboard/land/add" element={<AddLandPage />} />
                <Route path="/dashboard/schemes" element={<SchemesPage />} />
                <Route path="/dashboard/applications" element={<ApplicationTrackingPage />} />
                <Route path="/dashboard/benefits" element={<MyBenefitsPage />} />
                <Route path="/dashboard/profile" element={<FarmerProfilePage />} />
                <Route path="/dashboard/bot" element={<AgriBotPage />} />
                <Route path="/dashboard/drone-monitoring" element={<DroneMonitoringPage />} />
                <Route path="/dashboard/gis" element={<GisIntelligencePage />} />
              </Route>
            </Route>

            {/* Admin & Super Admin Routes */}
            <Route element={<RoleProtectedRoute allowedRoles={['admin', 'super_admin']} />}>
              <Route element={<AdminLayout />}>
                {/* Unified Dashboards */}
                <Route path="/super-admin" element={<SuperAdminDashboardPage />} />
                <Route path="/drone-dashboard" element={<SuperAdminDroneMonitoringPage />} />
                <Route path="/admin/analytics" element={<AiClusterAnalyticsPage />} />
                
                {/* Fallbacks / Aliases */}
                <Route path="/admin/dashboard" element={<SuperAdminDashboardPage />} />
                <Route path="/superadmin/dashboard" element={<SuperAdminDashboardPage />} />
                <Route path="/admin/drone" element={<SuperAdminDroneMonitoringPage />} />
                <Route path="/superadmin/drone" element={<SuperAdminDroneMonitoringPage />} />

                {/* New Workflows */}
                <Route path="/admin/land-verifications" element={<LandVerificationPage />} />
                <Route path="/admin/scheme-approvals" element={<SchemeApprovalPage />} />
                <Route path="/admin/beneficiaries" element={<BeneficiaryManagementPage />} />

                {/* Other Unified Modules */}
                <Route path="/superadmin/reports" element={<ReportsInsightsPage />} />
                <Route path="/admin/reports" element={<ReportsInsightsPage />} />
                <Route path="/superadmin/notifications" element={<NotificationCenterPage />} />
                <Route path="/admin/notifications" element={<NotificationCenterPage />} />
                <Route path="/superadmin/fraud" element={<FraudDetectionPage />} />
                <Route path="/admin/fraud" element={<FraudDetectionPage />} />
                <Route path="/superadmin/activity" element={<SystemActivityPage />} />
                <Route path="/admin/activity" element={<SystemActivityPage />} />
                <Route path="/superadmin/settings" element={<PlatformSettingsPage />} />
                <Route path="/admin/settings" element={<PlatformSettingsPage />} />
              </Route>
            </Route>

            {/* General Protected Routes */}
            <Route element={<RoleProtectedRoute allowedRoles={['farmer', 'admin', 'super_admin']} />}>
              <Route path="/update-password" element={<UpdatePasswordPage />} />
            </Route>
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
