import React, { useState } from 'react';
import { Bell, Send, Users, MapPin, AlertCircle, Loader } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCachedFetch } from '../../hooks/useCachedFetch';
import api from '../../services/api';
import { toast } from 'react-toastify';

export default function NotificationCenterPage() {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [audience, setAudience] = useState('All Users');
  const [type, setType] = useState('Information');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch recent broadcasts
  const { data: response, loading, setData } = useCachedFetch('/api/admin/notifications/broadcasts');
  const broadcasts = response?.data || [];

  const handleBroadcast = async () => {
    if (!title || !message) {
      toast.error('Title and message are required.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.post('/api/admin/notifications/broadcast', {
        title,
        message,
        audience,
        type
      });
      toast.success('Broadcast sent successfully!');
      setTitle('');
      setMessage('');
      
      // Prepend the new broadcast to the list without reloading
      const newBroadcast = res.data.data;
      if (newBroadcast) {
          setData({
              success: true,
              data: [newBroadcast, ...broadcasts]
          });
      }
    } catch (error) {
      console.error("Broadcast failed", error);
      toast.error('Failed to send broadcast.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getTypeIcon = (typeStr) => {
    switch (typeStr?.toLowerCase()) {
      case 'emergency':
      case 'weather_alert':
      case 'weather alert':
        return <AlertCircle className="text-orange-500 mt-1" size={20} />;
      default:
        return <Bell className="text-blue-500 mt-1" size={20} />;
    }
  };

  const getTypeColor = (typeStr) => {
    switch (typeStr?.toLowerCase()) {
      case 'emergency':
      case 'weather_alert':
      case 'weather alert':
        return 'bg-orange-50 dark:bg-orange-500/10 border-orange-200 dark:border-orange-500/20';
      default:
        return 'bg-blue-50 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/20';
    }
  };

  const getTextColor = (typeStr) => {
    switch (typeStr?.toLowerCase()) {
      case 'emergency':
      case 'weather_alert':
      case 'weather alert':
        return 'text-orange-700 dark:text-orange-400 text-orange-600/80 dark:text-orange-400/80 text-orange-700/60 dark:text-orange-400/60'; // We'll just split it in usage
      default:
        return 'text-blue-700 dark:text-blue-400 text-blue-600/80 dark:text-blue-400/80 text-blue-700/60 dark:text-blue-400/60';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-green-600 mb-2 flex items-center gap-3">
            <Bell className="text-emerald-500" size={32} />
            Notification Center
          </h1>
          <p className="text-gray-500 dark:text-gray-400">Broadcast alerts and manage system-wide notifications.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-gray-200 dark:border-gray-800 rounded-3xl p-6 shadow-xl"
        >
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Compose Broadcast</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Alert Title</label>
              <input 
                type="text" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Heavy Rainfall Warning"
                className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-emerald-500 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Message</label>
              <textarea 
                rows="4"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Enter alert details..."
                className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-emerald-500 dark:text-white resize-none"
              ></textarea>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Target Audience</label>
                <select 
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-emerald-500 dark:text-white"
                >
                  <option>All Users</option>
                  <option>Only Farmers</option>
                  <option>Only Admins</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Alert Type</label>
                <select 
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-emerald-500 dark:text-white"
                >
                  <option>Information</option>
                  <option>Weather Alert</option>
                  <option>System Maintenance</option>
                  <option>Emergency</option>
                </select>
              </div>
            </div>
            <button 
              onClick={handleBroadcast}
              disabled={isSubmitting}
              className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white px-5 py-3 rounded-xl font-bold transition-colors shadow-lg shadow-emerald-500/30 flex items-center justify-center gap-2 mt-4"
            >
              {isSubmitting ? <Loader className="animate-spin" size={20} /> : <Send size={20} />}
              {isSubmitting ? 'Broadcasting...' : 'Broadcast Alert'}
            </button>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-gray-200 dark:border-gray-800 rounded-3xl p-6 shadow-xl flex flex-col max-h-[600px]"
        >
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Recent Broadcasts</h3>
          
          <div className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
            {loading ? (
              <div className="flex items-center justify-center h-40">
                <Loader className="animate-spin text-emerald-500" size={32} />
              </div>
            ) : broadcasts.length === 0 ? (
              <div className="text-center text-gray-500 dark:text-gray-400 py-10">
                No broadcasts sent yet.
              </div>
            ) : (
              broadcasts.map((broadcast) => (
                <div key={broadcast._id} className={`p-4 rounded-2xl border ${getTypeColor(broadcast.type)}`}>
                  <div className="flex items-start gap-3">
                    {getTypeIcon(broadcast.type)}
                    <div>
                      <h4 className={`font-bold ${broadcast.type === 'weather_alert' || broadcast.type === 'emergency' ? 'text-orange-700 dark:text-orange-400' : 'text-blue-700 dark:text-blue-400'}`}>
                        {broadcast.title}
                      </h4>
                      <p className={`text-sm mt-1 ${broadcast.type === 'weather_alert' || broadcast.type === 'emergency' ? 'text-orange-600/80 dark:text-orange-400/80' : 'text-blue-600/80 dark:text-blue-400/80'}`}>
                        {broadcast.message}
                      </p>
                      <div className={`flex gap-4 mt-3 text-xs font-semibold ${broadcast.type === 'weather_alert' || broadcast.type === 'emergency' ? 'text-orange-700/60 dark:text-orange-400/60' : 'text-blue-700/60 dark:text-blue-400/60'}`}>
                        <span className="flex items-center gap-1"><Users size={14}/> {broadcast.audience || 'All Users'}</span>
                        <span className="flex items-center gap-1"><AlertCircle size={14}/> {new Date(broadcast.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
