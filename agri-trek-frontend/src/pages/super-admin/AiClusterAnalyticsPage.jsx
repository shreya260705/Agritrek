import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BrainCircuit, Activity, TrendingUp, AlertOctagon, Target, Zap, Loader2, FileText, ChevronDown } from 'lucide-react';
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer,
  ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Scatter
} from 'recharts';
import api from '../../services/api';

export default function AiClusterAnalyticsPage() {
  const [lands, setLands] = useState([]);
  const [selectedLandId, setSelectedLandId] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [analyzedLandId, setAnalyzedLandId] = useState('');

  useEffect(() => {
    const fetchLands = async () => {
      try {
        const res = await api.get('/api/superadmin/analytics-lands');
        if (res.data) {
          const formattedLands = res.data.map(l => ({
            ...l,
            id: l._id?.$oid || l._id || l.id
          }));
          setLands(formattedLands);
        }
      } catch (err) {
        console.error("Failed to fetch lands");
      }
    };
    fetchLands();
  }, []);

  const fetchAnalytics = async (landId = '') => {
    setLoading(true);
    setGenerating(!!landId); // Show generator state if a specific land is selected
    try {
      const url = landId ? `/api/superadmin/analytics-data?land_id=${landId}` : '/api/superadmin/analytics-data';
      const res = await api.get(url);
      setData(res.data);
      setAnalyzedLandId(landId);
    } catch (err) {
      console.error("Failed to fetch analytics");
    } finally {
      setLoading(false);
      setGenerating(false);
    }
  };

  // Initial load (Global Overview)
  useEffect(() => {
    fetchAnalytics('');
  }, []);

  const handleRunAnalysis = () => {
    fetchAnalytics(selectedLandId);
  };

  const renderFormattedText = (text) => {
    if (!text) return null;
    return text.split('\n').map((line, i) => {
      if (line.startsWith('## ')) return <h3 key={i} className="text-xl font-bold mt-4 mb-2 text-gray-800 dark:text-emerald-400">{line.replace('## ', '')}</h3>;
      if (line.startsWith('# ')) return <h2 key={i} className="text-2xl font-bold mt-6 mb-3 text-gray-900 dark:text-emerald-300">{line.replace('# ', '')}</h2>;
      if (line.startsWith('* **') || line.startsWith('- **')) {
        const parts = line.split('**');
        return <p key={i} className="mb-2 pl-4 flex"><span className="mr-2 text-emerald-500">•</span> <span><strong className="text-gray-900 dark:text-white">{parts[1]}</strong>{parts.slice(2).join('')}</span></p>;
      }
      if (line.startsWith('* ') || line.startsWith('- ')) return <p key={i} className="mb-2 pl-4 flex"><span className="mr-2 text-emerald-500">•</span> <span>{line.substring(2)}</span></p>;
      if (line.trim() === '') return <br key={i} />;
      
      // Basic bold parsing for inline text
      const parts = line.split(/\*\*(.*?)\*\*/g);
      return (
        <p key={i} className="mb-2 text-gray-700 dark:text-gray-300">
          {parts.map((part, idx) => (idx % 2 === 1 ? <strong key={idx} className="text-gray-900 dark:text-white">{part}</strong> : part))}
        </p>
      );
    });
  };

  if (loading) {
    return <div className="flex h-full items-center justify-center text-emerald-500">Loading AI Analytics...</div>;
  }

  const radarData = data?.radarData || [];
  const composedData = data?.composedData || [];
  const insights = data?.insights || [];
  const comprehensiveReport = data?.comprehensive_report || '';

  if (loading && !data) {
    return (
      <div className="flex flex-col h-full items-center justify-center text-emerald-500 gap-4">
        <Loader2 className="animate-spin w-10 h-10" />
        <p className="font-mono text-sm animate-pulse">Initializing Neural Matrices...</p>
      </div>
    );
  }
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-green-600 mb-2 flex items-center gap-3">
            <BrainCircuit className="text-emerald-500" size={32} />
            AI Cluster Analytics Center
          </h1>
          <p className="text-gray-500 dark:text-gray-400">Deep learning insights, precision clustering, and predictive agricultural models.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <select
              value={selectedLandId}
              onChange={(e) => setSelectedLandId(e.target.value)}
              className="appearance-none bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 py-2.5 pl-4 pr-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 cursor-pointer shadow-sm min-w-[200px]"
            >
              <option value="">Global Overview</option>
              {lands.map((l, idx) => (
                <option key={l.id || idx} value={l.id}>{l.title} - {l.village}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none w-5 h-5" />
          </div>
          
          <button 
            onClick={handleRunAnalysis}
            disabled={generating}
            className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-70 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-lg shadow-emerald-500/30"
          >
            {generating ? <Loader2 className="animate-spin" size={20} /> : <Zap size={20} />}
            {generating ? 'Synthesizing...' : 'Run Analysis'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Radar Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-gray-200 dark:border-gray-800 rounded-3xl p-6 shadow-xl flex flex-col"
        >
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <Target className="text-blue-500" />
            Cluster Comparison Model
          </h3>
          <div className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="#374151" opacity={0.5} />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} axisLine={false} />
                <Radar name="Cluster A" dataKey="A" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                <Radar name="Cluster B" dataKey="B" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                <Legend wrapperStyle={{ fontSize: '12px', color: '#9ca3af' }} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(17, 24, 39, 0.9)', borderColor: '#374151', borderRadius: '12px', color: '#fff' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Composed Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-gray-200 dark:border-gray-800 rounded-3xl p-6 shadow-xl flex flex-col"
        >
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <Activity className="text-purple-500" />
            Predictive Health & Yield Analysis
          </h3>
          <div className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <ComposedChart data={composedData} margin={{ top: 20, right: 20, bottom: 20, left: -20 }}>
                <CartesianGrid stroke="#374151" strokeDasharray="3 3" vertical={false} opacity={0.3} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} dy={10} />
                <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(17, 24, 39, 0.9)', borderColor: '#374151', borderRadius: '12px', color: '#fff' }} />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar yAxisId="left" dataKey="yield" barSize={20} fill="#10b981" radius={[4, 4, 0, 0]} name="Predicted Yield" />
                <Line yAxisId="right" type="monotone" dataKey="risk" stroke="#ef4444" strokeWidth={3} dot={{r: 4}} name="Risk Factor" />
                <Scatter yAxisId="left" dataKey="healthScore" fill="#8b5cf6" name="Health Score" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* AI Insights Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {insights.map((insight, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 + 0.2 }}
            className="bg-gradient-to-br from-gray-50 to-white dark:from-gray-800/50 dark:to-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-6 relative overflow-hidden group hover:border-emerald-500/50 transition-colors"
          >
            <div className={`w-12 h-12 rounded-2xl mb-4 flex items-center justify-center 
              ${insight.color === 'emerald' ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : ''}
              ${insight.color === 'orange' ? 'bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400' : ''}
              ${insight.color === 'red' ? 'bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400' : ''}
              ${insight.color === 'blue' ? 'bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400' : ''}
            `}>
              {insight.icon === 'TrendingUp' && <TrendingUp size={24} />}
              {insight.icon === 'AlertOctagon' && <AlertOctagon size={24} />}
              {insight.icon === 'Target' && <Target size={24} />}
            </div>
            <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{insight.title}</h4>
            <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">{insight.desc}</p>
            
            <div className="absolute top-4 right-4 px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs font-bold text-gray-500 dark:text-gray-400">
              AI Generated
            </div>
          </motion.div>
        ))}
      </div>

      {/* Comprehensive Report Section */}
      <AnimatePresence>
        {comprehensiveReport && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-gray-200 dark:border-gray-800 rounded-3xl p-8 shadow-xl relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-[80px] pointer-events-none mix-blend-screen" />
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
              <FileText className="text-emerald-500" size={28} />
              Comprehensive AI Generation Report
            </h3>
            
            {generating ? (
              <div className="py-12 flex flex-col items-center justify-center gap-4 text-emerald-500">
                <Loader2 className="w-8 h-8 animate-spin" />
                <p className="font-mono text-sm animate-pulse">Establishing secure link with Gemini Intelligence...</p>
              </div>
            ) : (
              <div className="prose prose-emerald dark:prose-invert max-w-none text-gray-600 dark:text-gray-300">
                {renderFormattedText(comprehensiveReport)}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
