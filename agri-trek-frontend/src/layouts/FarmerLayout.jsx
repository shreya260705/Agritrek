import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Home, Map, FileText, User, MessageSquare, Bell, Crosshair, X, Moon, Sun, Gift } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import { toast } from 'react-toastify';

const FarmerLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [expandedId, setExpandedId] = useState(null);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/api/notifications');
      if (res.data.success) setNotifications(res.data.data);
    } catch (err) {
      console.error('Failed to fetch notifications', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000); // Polling every minute
    return () => clearInterval(interval);
  }, []);

  const markAsRead = async (id) => {
    try {
      await api.put(`/api/notifications/${id}/read`);
      setNotifications(notifications.map(n => n.id === id || n._id === id ? { ...n, read: true } : n));
    } catch (err) {}
  };

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const links = [
    { path: '/dashboard', label: 'Overview', icon: Home, exact: true },
    { path: '/dashboard/land', label: 'My Land Details', icon: Map },
    { path: '/dashboard/gis', label: 'GIS Intelligence', icon: Map },
    { path: '/dashboard/schemes', label: 'Scheme Applications', icon: FileText },
    { path: '/dashboard/benefits', label: 'My Benefits', icon: Gift },
    { path: '/dashboard/bot', label: 'Agri-Bot Assistant', icon: MessageSquare },
    { path: '/dashboard/drone-monitoring', label: 'Precision Drone Map', icon: Crosshair },
    { path: '/dashboard/profile', label: 'My Profile', icon: User },
  ];

  return (
    <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 font-sans flex ${darkMode ? 'text-white' : 'text-gray-900'} selection:bg-primary/30`}>
      
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-white dark:bg-gray-950 border-b border-gray-200 dark:border-gray-800">
        <div className="font-black text-xl text-primary">Agri-Trek</div>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white"><Menu size={24} /></button>
      </div>

      {/* Sidebar (Desktop) */}
      <aside className={`${sidebarOpen ? 'block' : 'hidden'} md:flex flex-col w-64 bg-white dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800 h-screen sticky top-0 relative overflow-hidden z-20`}>
        {/* Decorative background glow */}
        {darkMode && (
          <div className="absolute top-0 left-0 w-full h-32 bg-primary/10 blur-[50px] -z-10 rounded-full mix-blend-screen pointer-events-none"></div>
        )}

        <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center">
          <div>
            <div className="text-2xl font-black tracking-tighter text-primary uppercase flex items-center gap-2">
               <div className="w-8 h-8 bg-primary/10 dark:bg-primary/20 rounded-lg flex items-center justify-center border border-primary/20 dark:border-primary/30">
                <span className="text-primary text-xl leading-none font-sans">A</span>
               </div>
               Agri-Trek
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 font-bold tracking-widest uppercase">Farmer Portal</p>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.exact}
              className={({ isActive }) => 
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-300 relative overflow-hidden group ${
                  isActive 
                    ? 'text-emerald-600 dark:text-emerald-400 font-medium' 
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-gray-200'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.div 
                      layoutId="activeTab"
                      className="absolute inset-0 bg-emerald-50 dark:bg-emerald-500/10 rounded-xl z-0"
                      initial={false}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                  <link.icon size={18} className="relative z-10" />
                  <span className="relative z-10">{link.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-gray-800 relative z-10 bg-white dark:bg-gray-950">
          <div className="flex items-center gap-3 px-3 py-2 mb-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 dark:bg-primary/20 flex items-center justify-center text-primary font-bold border border-primary/20 dark:border-primary/30">
              {user?.name?.charAt(0) || 'F'}
            </div>
            <div className="flex-1 truncate">
              <div className="text-sm font-bold text-gray-900 dark:text-white truncate">{user?.name || 'Farmer'}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.role || 'Farmer'}</div>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl font-bold hover:bg-red-100 dark:hover:bg-red-900/40 border border-transparent dark:border-red-500/20 transition-colors text-sm"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Global ambient glow */}
        {darkMode && (
          <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full pointer-events-none -z-10"></div>
        )}
        
        {/* Top Header */}
        <header className="h-16 border-b border-gray-200 dark:border-gray-800 flex items-center justify-end px-8 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-4">
             <button 
               onClick={() => setDarkMode(!darkMode)}
               className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
             >
               {darkMode ? <Sun size={20} /> : <Moon size={20} />}
             </button>
             <div className="relative">
               <button onClick={() => setShowNotifications(!showNotifications)} className="relative p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white transition-colors">
                  <Bell size={20} />
                  {notifications.filter(n => !n.read).length > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full animate-pulse border-2 border-white dark:border-gray-950">
                      {notifications.filter(n => !n.read).length}
                    </span>
                  )}
               </button>

               <AnimatePresence>
                 {showNotifications && (
                   <motion.div 
                     initial={{ opacity: 0, y: 10, scale: 0.95 }}
                     animate={{ opacity: 1, y: 0, scale: 1 }}
                     exit={{ opacity: 0, y: 10, scale: 0.95 }}
                     className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-xl overflow-hidden z-50 origin-top-right"
                   >
                     <div className="p-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 flex justify-between items-center">
                       <h3 className="font-bold text-gray-900 dark:text-white">Notifications</h3>
                       <span className="text-xs bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 px-2 py-1 rounded-full font-bold">
                         {notifications.filter(n => !n.read).length} New
                       </span>
                     </div>
                     <div className="max-h-80 overflow-y-auto">
                       {notifications.length === 0 ? (
                         <div className="p-6 text-center text-sm text-gray-500 dark:text-gray-400">No notifications yet.</div>
                       ) : (
                         notifications.map(n => (
                           <div 
                             key={n._id || n.id} 
                             onClick={() => {
                                markAsRead(n._id || n.id);
                                setExpandedId(expandedId === (n._id || n.id) ? null : (n._id || n.id));
                             }}
                             className={`p-4 border-b border-gray-100 dark:border-gray-800/50 cursor-pointer transition-colors ${!n.read ? 'bg-emerald-50/50 dark:bg-emerald-900/10' : 'hover:bg-gray-50 dark:hover:bg-gray-800/30'}`}
                           >
                             <div className="flex gap-3">
                               <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${!n.read ? 'bg-emerald-500' : 'bg-transparent'}`}></div>
                               <div>
                                 <h4 className={`text-sm font-bold ${!n.read ? 'text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-300'}`}>{n.title}</h4>
                                 <p className={`text-xs text-gray-500 dark:text-gray-400 mt-1 ${expandedId === (n._id || n.id) ? '' : 'line-clamp-2'}`}>{n.message}</p>
                                 {n.message && n.message.length > 80 && (
                                   <button 
                                     onClick={(e) => {
                                        e.stopPropagation();
                                        setExpandedId(expandedId === (n._id || n.id) ? null : (n._id || n.id));
                                     }}
                                     className="text-[10px] text-emerald-600 dark:text-emerald-400 hover:underline mt-1 font-bold block"
                                   >
                                     {expandedId === (n._id || n.id) ? 'See Less' : 'See More'}
                                   </button>
                                 )}
                                 <span className="text-[10px] text-gray-400 dark:text-gray-500 mt-2 block font-medium">
                                   {new Date(n.created_at).toLocaleString()}
                                 </span>
                               </div>
                             </div>
                           </div>
                         ))
                       )}
                     </div>
                   </motion.div>
                 )}
               </AnimatePresence>
             </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </div>
      </main>

    </div>
  );
};

export default FarmerLayout;
