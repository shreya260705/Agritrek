import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, ShieldAlert, Shield, Activity, Search, RefreshCw, Bot } from 'lucide-react';
import api from '../../services/api';

export default function FraudDetectionPage() {
  const [alerts, setAlerts] = useState([]);
  const [stats, setStats] = useState({ critical: 0, investigating: 0, resolved: 0 });
  const [loading, setLoading] = useState(true);
  const [reportLoading, setReportLoading] = useState(false);
  const [threatReport, setThreatReport] = useState(null);

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/superadmin/fraud-alerts');
      setAlerts(res.data.alerts);
      setStats(res.data.stats);
    } catch (err) {
      console.error("Failed to fetch fraud alerts", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const updateStatus = async (id, newStatus) => {
    try {
      await api.put(`/api/superadmin/fraud-alerts/${id}/status`, { status: newStatus });
      fetchAlerts();
    } catch (err) {
      console.error("Failed to update status", err);
    }
  };

  const generateReport = async () => {
    setReportLoading(true);
    setThreatReport(null);
    try {
      const res = await api.post('/api/superadmin/fraud-alerts/generate-report');
      setThreatReport(res.data.report);
    } catch (err) {
      setThreatReport(err.response?.data?.message || "Failed to generate report.");
    } finally {
      setReportLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-500 to-orange-500 mb-2 flex items-center gap-3">
            <ShieldAlert className="text-red-500" size={32} />
            Live Fraud Detection System
          </h1>
          <p className="text-gray-500 dark:text-gray-400">Real-time intelligent anomaly detection and suspicious activity monitoring.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={fetchAlerts}
            className="p-2.5 rounded-xl border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            <RefreshCw size={20} className={`text-gray-600 dark:text-gray-400 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button 
            onClick={generateReport}
            disabled={reportLoading}
            className="bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-lg shadow-red-500/30 flex items-center gap-2"
          >
            {reportLoading ? <RefreshCw size={18} className="animate-spin" /> : <Activity size={18} />} 
            Generate AI Threat Report
          </button>
        </div>
      </div>

      {threatReport && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-gray-900 border border-red-500/50 rounded-2xl p-6 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-10 bg-red-500/5 blur-3xl rounded-full"></div>
          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Bot className="text-red-400" /> AI Threat Intelligence Report
          </h3>
          <div className="prose prose-invert max-w-none text-gray-300">
            {threatReport.split('\n').map((line, i) => (
              <p key={i} className="mb-2">{line}</p>
            ))}
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-red-200 dark:border-red-900/50 rounded-2xl p-6 shadow-lg shadow-red-500/5">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-gray-500 dark:text-gray-400 font-medium">Critical Threats</h3>
            <div className="p-2 bg-red-100 dark:bg-red-500/20 rounded-lg text-red-500"><AlertTriangle size={20} /></div>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.critical}</p>
        </div>
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-orange-200 dark:border-orange-900/50 rounded-2xl p-6 shadow-lg shadow-orange-500/5">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-gray-500 dark:text-gray-400 font-medium">Under Investigation</h3>
            <div className="p-2 bg-orange-100 dark:bg-orange-500/20 rounded-lg text-orange-500"><Search size={20} /></div>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.investigating}</p>
        </div>
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-emerald-200 dark:border-emerald-900/50 rounded-2xl p-6 shadow-lg shadow-emerald-500/5">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-gray-500 dark:text-gray-400 font-medium">Resolved Cases</h3>
            <div className="p-2 bg-emerald-100 dark:bg-emerald-500/20 rounded-lg text-emerald-500"><Shield size={20} /></div>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.resolved}</p>
        </div>
      </div>

      <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-gray-200 dark:border-gray-800 rounded-3xl p-6 shadow-xl">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Recent Suspicious Activities</h3>
        {loading && alerts.length === 0 ? (
          <div className="text-center py-10 text-gray-500">Scanning for anomalies...</div>
        ) : alerts.length === 0 ? (
           <div className="text-center py-10 text-emerald-500 font-medium flex items-center justify-center gap-2">
            <Shield size={24} /> System secure. No anomalies detected.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800 text-sm text-gray-500 dark:text-gray-400 font-medium">
                  <th className="pb-4 pr-4">Alert ID</th>
                  <th className="pb-4 pr-4">Type</th>
                  <th className="pb-4 pr-4">Target Entity</th>
                  <th className="pb-4 pr-4">Severity</th>
                  <th className="pb-4 pr-4">Date</th>
                  <th className="pb-4 pr-4 text-right">Status Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800/50">
                {alerts.map((alert, idx) => (
                  <motion.tr 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    key={alert.id} 
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors"
                  >
                    <td className="py-4 pr-4 font-mono text-sm text-gray-900 dark:text-gray-400">...{alert.id.slice(-6)}</td>
                    <td className="py-4 pr-4 text-gray-700 dark:text-gray-300 font-semibold">{alert.type}</td>
                    <td className="py-4 pr-4 text-gray-600 dark:text-gray-400 truncate max-w-[150px]" title={alert.user}>{alert.user}</td>
                    <td className="py-4 pr-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold uppercase
                        ${alert.severity === 'Critical' ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400' : ''}
                        ${alert.severity === 'High' ? 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400' : ''}
                        ${alert.severity === 'Medium' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400' : ''}
                      `}>
                        {alert.severity}
                      </span>
                    </td>
                    <td className="py-4 pr-4 text-gray-500 text-sm">{alert.date}</td>
                    <td className="py-4 pr-4 text-right">
                      {alert.status === 'Open' && (
                        <button onClick={() => updateStatus(alert.id, 'Investigating')} className="text-sm font-medium px-3 py-1 rounded bg-orange-100 text-orange-600 hover:bg-orange-200 dark:bg-orange-900/30 dark:text-orange-400 transition">Investigate</button>
                      )}
                      {alert.status === 'Investigating' && (
                        <button onClick={() => updateStatus(alert.id, 'Resolved')} className="text-sm font-medium px-3 py-1 rounded bg-emerald-100 text-emerald-600 hover:bg-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 transition">Resolve</button>
                      )}
                      {alert.status === 'Resolved' && (
                        <span className="text-sm font-medium text-emerald-500 flex items-center justify-end gap-1"><Shield size={14} /> Resolved</span>
                      )}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
