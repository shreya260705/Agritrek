import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, UserCheck, Map, BrainCircuit, Plane, FileText, AlertTriangle, Activity } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer
} from 'recharts';
import api from '../../services/api';
import { toast } from 'react-toastify';



import { useCachedFetch } from '../../hooks/useCachedFetch';

const StatCard = ({ item, index }) => {
  const colorClasses = {
    emerald: 'from-emerald-500/20 to-green-500/10 text-emerald-500 border-emerald-500/20',
    blue: 'from-blue-500/20 to-sky-500/10 text-blue-500 border-blue-500/20',
    indigo: 'from-indigo-500/20 to-purple-500/10 text-indigo-500 border-indigo-500/20',
    purple: 'from-purple-500/20 to-fuchsia-500/10 text-purple-500 border-purple-500/20',
    cyan: 'from-cyan-500/20 to-blue-500/10 text-cyan-500 border-cyan-500/20',
    orange: 'from-orange-500/20 to-amber-500/10 text-orange-500 border-orange-500/20',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-gray-200 dark:border-gray-800 rounded-3xl p-6 relative overflow-hidden group hover:shadow-2xl transition-all duration-300"
    >
      <div className={`absolute -right-6 -top-6 w-32 h-32 bg-gradient-to-br ${colorClasses[item.color]} rounded-full blur-3xl opacity-50 group-hover:opacity-100 transition-opacity duration-500`} />
      
      <div className="flex justify-between items-start relative z-10">
        <div>
          <p className="text-gray-500 dark:text-gray-400 font-medium text-sm mb-1">{item.label}</p>
          <motion.h3 
            initial={{ scale: 0.5 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 100, delay: index * 0.1 + 0.2 }}
            className="text-3xl font-bold text-gray-900 dark:text-white"
          >
            {item.value}
          </motion.h3>
        </div>
        <div className={`p-3 rounded-2xl bg-gradient-to-br ${colorClasses[item.color]} bg-opacity-20 backdrop-blur-md border border-white/10`}>
          <item.icon size={24} className="currentColor" />
        </div>
      </div>
    </motion.div>
  );
};

export default function DashboardPage() {
  const { data, loading } = useCachedFetch('/api/superadmin/dashboard');
  
  const stats = data?.stats || null;
  const alerts = data?.fraudAlerts || [];
  const productivityData = data?.productivityTrends || [];

  const statItems = stats ? [
    { label: 'Total Farmers', value: stats.totalFarmers.toLocaleString(), icon: Users, color: 'emerald' },
    { label: 'Active Admins', value: stats.activeAdmins.toLocaleString(), icon: UserCheck, color: 'blue' },
    { label: 'Registered Lands', value: stats.totalLands.toLocaleString(), icon: Map, color: 'indigo' },
    { label: 'AI Cluster Reports', value: stats.aiClusterReports.toLocaleString(), icon: BrainCircuit, color: 'purple' },
    { label: 'Drone Scans', value: stats.droneAnalysisCount.toLocaleString(), icon: Plane, color: 'cyan' },
    { label: 'Scheme Applications', value: stats.totalSchemes.toLocaleString(), icon: FileText, color: 'orange' },
  ] : [];

  if (loading) {
    return <div className="h-full flex items-center justify-center text-emerald-500">Loading Dashboard...</div>;
  }

  return (
    <div className="space-y-8">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-green-600 mb-2">
            System Overview
          </h1>
          <p className="text-gray-500 dark:text-gray-400">Real-time intelligence and AI analytics across all clusters.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            System Live
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        {statItems.map((stat, idx) => (
          <StatCard key={idx} item={stat} index={idx} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-gray-200 dark:border-gray-800 rounded-3xl p-6 shadow-xl"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Activity className="text-emerald-500" />
              Land Productivity Trends
            </h3>
            <select className="bg-gray-100 dark:bg-gray-800 border-none text-sm rounded-lg px-4 py-2 focus:ring-emerald-500 dark:text-gray-200">
              <option>Last 6 Months</option>
              <option>This Year</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <AreaChart data={productivityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorHigh" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorMedium" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.2} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: 'rgba(17, 24, 39, 0.9)', borderColor: '#374151', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ color: '#e5e7eb' }}
                />
                <Area type="monotone" dataKey="high" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorHigh)" />
                <Area type="monotone" dataKey="medium" stroke="#f59e0b" strokeWidth={3} fillOpacity={1} fill="url(#colorMedium)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Alerts & Activity Feed */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-gray-200 dark:border-gray-800 rounded-3xl p-6 shadow-xl flex flex-col"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <AlertTriangle className="text-orange-500" />
              Live System Alerts
            </h3>
          </div>
          <div className="flex-1 space-y-4 overflow-y-auto pr-2 scrollbar-hide">
            {alerts.length === 0 ? (
              <p className="text-gray-500 text-sm text-center mt-4">No recent alerts</p>
            ) : alerts.map((alert, i) => (
              <motion.div 
                key={alert._id || i}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 + 0.3 }}
                className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50 hover:border-gray-200 dark:hover:border-gray-600 transition-colors"
              >
                <div className="flex justify-between items-start mb-2">
                  <span className={`text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wider
                    ${alert.severity === 'high' ? 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400' : 'bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400'}
                  `}>
                    {alert.type || 'alert'}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                    {new Date(alert.created_at).toLocaleString()}
                  </span>
                </div>
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{alert.message || alert.title}</p>
              </motion.div>
            ))}
          </div>
          <button className="mt-4 w-full py-3 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
            View All Alerts
          </button>
        </motion.div>
      </div>
    </div>
  );
}
