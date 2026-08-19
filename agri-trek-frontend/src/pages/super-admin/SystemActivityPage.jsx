import React from 'react';
import { motion } from 'framer-motion';
import { Activity, Database, LogIn, FileText, CheckCircle, Map, AlertCircle } from 'lucide-react';
import { useCachedFetch } from '../../hooks/useCachedFetch';

export default function SystemActivityPage() {
  const { data: logs = [], loading } = useCachedFetch('/api/superadmin/activity-logs');

  const getLogStyle = (module) => {
    switch (module?.toLowerCase()) {
      case 'scheme': return { icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-500/10' };
      case 'gis': return { icon: Map, color: 'text-blue-500', bg: 'bg-blue-500/10' };
      case 'documents': return { icon: FileText, color: 'text-purple-500', bg: 'bg-purple-500/10' };
      case 'database': return { icon: Database, color: 'text-gray-500', bg: 'bg-gray-500/10' };
      case 'auth': return { icon: LogIn, color: 'text-orange-500', bg: 'bg-orange-500/10' };
      default: return { icon: AlertCircle, color: 'text-gray-500', bg: 'bg-gray-500/10' };
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-green-600 mb-2 flex items-center gap-3">
            <Activity className="text-emerald-500" size={32} />
            System Activity Monitoring
          </h1>
          <p className="text-gray-500 dark:text-gray-400">Real-time logs of all actions performed across the platform.</p>
        </div>
      </div>

      <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-gray-200 dark:border-gray-800 rounded-3xl p-6 shadow-xl max-w-4xl">
        {loading ? (
          <div className="flex justify-center items-center py-12 text-emerald-500">
            <Activity className="animate-spin mr-2" /> Loading logs...
          </div>
        ) : logs.length === 0 ? (
          <div className="text-center py-12 text-gray-500">No activity logs found.</div>
        ) : (
          <div className="relative border-l border-gray-200 dark:border-gray-800 ml-4 space-y-8 py-4">
            {logs.map((log, idx) => {
              const style = getLogStyle(log.module);
              const LogIcon = style.icon;
              return (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  key={log.id || idx} 
                  className="relative pl-8"
                >
                  <div className={`absolute -left-[20px] top-1 p-2 rounded-full ${style.bg} border border-white dark:border-gray-900`}>
                    <LogIcon size={16} className={style.color} />
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50 rounded-2xl p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-gray-900 dark:text-white">{log.action}</h4>
                      <span className="text-xs font-medium text-gray-500">{log.time}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <span className="text-gray-600 dark:text-gray-400 font-medium">By: {log.user}</span>
                      <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600"></span>
                      <span className={`px-2 py-0.5 rounded text-xs font-bold ${style.bg} ${style.color}`}>{log.module}</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
        {!loading && logs.length > 0 && (
          <div className="mt-8 text-center">
            <button className="text-emerald-600 dark:text-emerald-400 font-medium hover:underline">Load More Logs</button>
          </div>
        )}
      </div>
    </div>
  );
}
