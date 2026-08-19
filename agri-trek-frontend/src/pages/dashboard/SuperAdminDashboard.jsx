import React, { useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { Home, Users, Settings, Activity } from 'lucide-react';
import api from '../../services/api';

const SuperAdminDashboard = () => {
  const [formData, setFormData] = useState({ admin_id: '', name: '', password: '', password_confirmation: '' });
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  const links = [
    { path: '/superadmin/dashboard', label: 'Platform Overview', icon: Home, exact: true },
    { path: '/superadmin/dashboard/admins', label: 'Manage Admins', icon: Users },
    { path: '/superadmin/dashboard/permissions', label: 'Role Permissions', icon: Settings },
    { path: '/superadmin/dashboard/monitor', label: 'System Monitor', icon: Activity },
  ];

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', message: '' });

    try {
      await api.post('/api/superadmin/create-admin', formData);
      setStatus({ type: 'success', message: 'Admin account created successfully.' });
      setFormData({ admin_id: '', name: '', password: '', password_confirmation: '' });
    } catch (error) {
      setStatus({ 
        type: 'error', 
        message: error.response?.data?.message || 'Failed to create admin.' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout title="Super Admin Portal" links={links}>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white">Master Control</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage platform infrastructure and regional admins.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Stats Column */}
        <div className="space-y-6">
          <div className="bg-primary text-slate-950 p-6 rounded-3xl shadow-sm">
            <h3 className="text-slate-900/70 text-sm font-bold uppercase tracking-wider mb-2">System Status</h3>
            <p className="text-4xl font-black">All Systems Nominal</p>
          </div>
          
          <div className="grid grid-cols-2 gap-6">
             <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 p-6 rounded-3xl shadow-sm">
              <h3 className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase tracking-wider mb-2">Active Admins</h3>
              <p className="text-4xl font-black text-slate-900 dark:text-white">12</p>
            </div>
             <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 p-6 rounded-3xl shadow-sm">
              <h3 className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase tracking-wider mb-2">API Load</h3>
              <p className="text-4xl font-black text-slate-900 dark:text-white">24%</p>
            </div>
          </div>
        </div>

        {/* Create Admin Form */}
        <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-3xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
            <Users size={20} className="text-primary" /> Create New Admin
          </h2>
          
          {status.message && (
            <div className={`p-3 rounded-lg text-sm mb-4 border ${status.type === 'success' ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-900/50' : 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-900/50'}`}>
              {status.message}
            </div>
          )}

          <form onSubmit={handleCreateAdmin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Admin ID</label>
              <input 
                type="text" 
                placeholder="e.g. ADM001"
                value={formData.admin_id}
                onChange={e => setFormData({...formData, admin_id: e.target.value})}
                className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-xl py-2 px-4 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Officer Name</label>
              <input 
                type="text" 
                placeholder="Full Name"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-xl py-2 px-4 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Password</label>
                <input 
                  type="password" 
                  value={formData.password}
                  onChange={e => setFormData({...formData, password: e.target.value})}
                  className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-xl py-2 px-4 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Confirm</label>
                <input 
                  type="password" 
                  value={formData.password_confirmation}
                  onChange={e => setFormData({...formData, password_confirmation: e.target.value})}
                  className="w-full bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-xl py-2 px-4 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                  required
                />
              </div>
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-primary text-slate-950 font-black tracking-widest uppercase py-3 rounded-xl hover:brightness-110 transition-all disabled:opacity-70 mt-2"
            >
              {loading ? 'Creating...' : 'Provision Account'}
            </button>
          </form>
        </div>

      </div>
    </DashboardLayout>
  );
};

export default SuperAdminDashboard;
