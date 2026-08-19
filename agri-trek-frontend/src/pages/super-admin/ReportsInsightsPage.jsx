import React from 'react';
import { motion } from 'framer-motion';
import { FileBarChart, Download, FileText, BarChart2 } from 'lucide-react';

const reports = [
  { id: 1, title: 'Monthly Productivity Analysis', type: 'PDF', date: 'May 01, 2026', size: '2.4 MB' },
  { id: 2, title: 'Scheme Application Statistics', type: 'CSV', date: 'May 01, 2026', size: '1.1 MB' },
  { id: 3, title: 'AI Cluster Health Report', type: 'PDF', date: 'Apr 15, 2026', size: '4.8 MB' },
  { id: 4, title: 'Farmer Registration Data', type: 'CSV', date: 'Apr 01, 2026', size: '8.2 MB' },
];

export default function ReportsInsightsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-green-600 mb-2 flex items-center gap-3">
            <FileBarChart className="text-emerald-500" size={32} />
            Reports & Insights
          </h1>
          <p className="text-gray-500 dark:text-gray-400">Generate and export comprehensive analytics and system reports.</p>
        </div>
        <button className="bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-lg shadow-emerald-500/30 flex items-center gap-2">
          <BarChart2 size={18} /> Generate New Report
        </button>
      </div>

      <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-gray-200 dark:border-gray-800 rounded-3xl p-6 shadow-xl">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Generated Reports</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reports.map((report, idx) => (
            <motion.div 
              key={report.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="group bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 hover:border-emerald-500 dark:hover:border-emerald-500 transition-colors flex flex-col justify-between"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-xl ${report.type === 'PDF' ? 'bg-red-100 text-red-500 dark:bg-red-500/20' : 'bg-emerald-100 text-emerald-500 dark:bg-emerald-500/20'}`}>
                  <FileText size={24} />
                </div>
                <span className="text-xs font-bold px-2 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded uppercase">
                  {report.type}
                </span>
              </div>
              <h4 className="font-bold text-gray-900 dark:text-white mb-1 line-clamp-2 leading-tight">{report.title}</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{report.date} • {report.size}</p>
              
              <button className="w-full flex items-center justify-center gap-2 py-2.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 group-hover:border-emerald-500 group-hover:text-emerald-500 rounded-xl font-medium text-sm transition-colors text-gray-700 dark:text-gray-300">
                <Download size={16} /> Download
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
