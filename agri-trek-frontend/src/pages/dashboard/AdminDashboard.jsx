import React from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { Home, ShieldCheck, FileCheck, MapPin, BarChart2 } from 'lucide-react';

const AdminDashboard = () => {
  const links = [
    { path: '/admin/dashboard', label: 'Overview', icon: Home, exact: true },
    { path: '/admin/dashboard/farmers', label: 'Verify Farmers', icon: ShieldCheck },
    { path: '/admin/dashboard/schemes', label: 'Scheme Approvals', icon: FileCheck },
    { path: '/admin/dashboard/gis', label: 'GIS Dashboard', icon: MapPin },
    { path: '/admin/dashboard/reports', label: 'Analytics & Reports', icon: BarChart2 },
  ];

  return (
    <DashboardLayout title="Govt Admin Portal" links={links}>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white">Admin Control Center</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Monitor region-wide agricultural metrics.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 p-6 rounded-3xl shadow-sm">
          <h3 className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase tracking-wider mb-2">Pending Verifications</h3>
          <p className="text-4xl font-black text-orange-500">42</p>
        </div>
        <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 p-6 rounded-3xl shadow-sm">
          <h3 className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase tracking-wider mb-2">Active Farmers</h3>
          <p className="text-4xl font-black text-slate-900 dark:text-white">1,204</p>
        </div>
        <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 p-6 rounded-3xl shadow-sm">
          <h3 className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase tracking-wider mb-2">Schemes Applied</h3>
          <p className="text-4xl font-black text-slate-900 dark:text-white">356</p>
        </div>
        <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 p-6 rounded-3xl shadow-sm">
          <h3 className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase tracking-wider mb-2">GIS Anomalies</h3>
          <p className="text-4xl font-black text-red-500">3</p>
        </div>
      </div>

      <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-200 dark:border-white/10">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Recent Verifications Queue</h2>
        </div>
        <div className="p-6 text-center text-slate-500 dark:text-slate-400 py-12">
          Dashboard table UI will be populated here.
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
