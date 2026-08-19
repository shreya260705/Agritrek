import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, Users, Shield, UserCheck, Map, 
  BrainCircuit, Plane, AlertTriangle, Activity, 
  Bell, FileBarChart, Settings, LogOut, Menu, X, Moon, Sun,
  MapPin, CheckSquare, Gift
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

// Unified list of admin navigation items
const navItems = [
  { path: '/super-admin', name: 'Admin Overview', icon: LayoutDashboard },
  { path: '/admin/land-verifications', name: 'Land Verification', icon: MapPin },
  { path: '/admin/scheme-approvals', name: 'Scheme Approvals', icon: CheckSquare },
  { path: '/admin/beneficiaries', name: 'Beneficiaries', icon: Gift },
  { path: '/drone-dashboard', name: 'Drone Monitoring', icon: Plane },
  { path: '/admin/analytics', name: 'AI Analytics', icon: BrainCircuit },
  { path: '/admin/fraud', name: 'Fraud Detection', icon: AlertTriangle },
  { path: '/admin/activity', name: 'System Activity', icon: Activity },
  { path: '/admin/notifications', name: 'Notifications', icon: Bell },
  { path: '/admin/reports', name: 'Reports & Insights', icon: FileBarChart },
  { path: '/admin/settings', name: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, permissions, logout } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [expandedId, setExpandedId] = useState(null);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/api/notifications');
      if (res.data.success) setNotifications(res.data.data);
    } catch (err) {}
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, []);

  const markAsRead = async (id) => {
    try {
      await api.put(`/api/notifications/${id}/read`);
      setNotifications(notifications.map(n => (n.id === id || n._id === id) ? { ...n, read: true } : n));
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
    navigate('/login');
  };

  const currentNav = navItems.find(item => location.pathname.startsWith(item.path));

  return (
    <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 font-sans flex ${darkMode ? 'text-white' : 'text-gray-900'}`}>
      
      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 280, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="fixed inset-y-0 left-0 z-50 flex flex-col bg-white dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800 shadow-xl overflow-hidden"
          >
            <div className="flex items-center justify-between h-20 px-6 border-b border-gray-200 dark:border-gray-800 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center shadow-lg shadow-emerald-500/30">
                  <Shield className="text-white w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-green-600">Agri-Trek</h1>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Governance Portal</p>
                </div>
              </div>
              <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1 scrollbar-hide">
              {navItems.map((item) => {
                const isActive = location.pathname.startsWith(item.path);
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={() => `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative ${
                      isActive 
                        ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium' 
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-gray-200'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="active-indicator"
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-8 bg-emerald-500 rounded-r-full"
                      />
                    )}
                    <item.icon size={20} className={`transition-colors ${isActive ? 'text-emerald-500' : 'group-hover:text-gray-900 dark:group-hover:text-gray-200'}`} />
                    <span className="truncate">{item.name}</span>
                  </NavLink>
                );
              })}
            </div>

            <div className="p-4 border-t border-gray-200 dark:border-gray-800">
              <button 
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-4 py-3 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-colors font-medium"
              >
                <LogOut size={20} />
                <span>Logout</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col transition-all duration-300 ${sidebarOpen ? 'lg:ml-[280px]' : ''}`}>
        
        {/* Top Navbar */}
        <header className="h-20 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 sticky top-0 z-40 flex items-center justify-between px-6 lg:px-10">
          <div className="flex items-center gap-4">
            {!sidebarOpen && (
              <button 
                onClick={() => setSidebarOpen(true)}
                className="p-2 -ml-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <Menu size={24} />
              </button>
            )}
            <div className="hidden md:block">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white capitalize">
                {currentNav?.name || 'Portal'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <div className="relative">
               <button onClick={() => setShowNotifications(!showNotifications)} className="relative p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                 <Bell size={20} />
                 {notifications.filter(n => !n.read).length > 0 && (
                   <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white dark:border-gray-950">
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
                       <h3 className="font-bold text-gray-900 dark:text-white">Admin Alerts</h3>
                       <span className="text-xs bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 px-2 py-1 rounded-full font-bold">
                         {notifications.filter(n => !n.read).length} New
                       </span>
                     </div>
                     <div className="max-h-80 overflow-y-auto">
                       {notifications.length === 0 ? (
                         <div className="p-6 text-center text-sm text-gray-500 dark:text-gray-400">No admin alerts yet.</div>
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
                               <div className="flex-1">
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
                                 {n.type === 'document_upload' && expandedId === (n._id || n.id) && (
                                   <div className="mt-2 space-y-2">
                                     {n.document_paths?.map((path, idx) => (
                                       <a 
                                         key={idx}
                                         href={`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/storage/${path}`}
                                         target="_blank"
                                         rel="noopener noreferrer"
                                         onClick={(e) => e.stopPropagation()}
                                         className="flex items-center justify-center text-xs font-bold text-emerald-700 bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-400 dark:hover:bg-emerald-500/30 px-3 py-2 rounded-lg w-full transition-colors"
                                       >
                                         Open Uploaded Document {n.document_paths.length > 1 ? idx + 1 : ''}
                                       </a>
                                     ))}
                                     <button 
                                       onClick={(e) => {
                                          e.stopPropagation();
                                          navigate('/admin/land-verifications', { state: { autoOpenLandId: n.land_id } });
                                          setShowNotifications(false);
                                       }}
                                       className="text-xs font-bold text-gray-700 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 px-3 py-1.5 rounded-lg w-full transition-colors"
                                     >
                                       Review Entire Application
                                     </button>
                                   </div>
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

            <div className="w-px h-8 bg-gray-200 dark:bg-gray-800 mx-2"></div>

            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-gray-900 dark:text-white truncate max-w-[120px]">{user?.name || 'Admin'}</p>
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium uppercase tracking-wider">
                  {user?.role ? user.role.replace('admin_', '') : 'Admin'}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 dark:from-gray-600 dark:to-gray-800 flex items-center justify-center border-2 border-emerald-500/50 shadow-lg">
                <Shield className="w-5 h-5 text-emerald-400" />
              </div>
            </div>
          </div>
        </header>

        {/* Page Content Outlet */}
        <main className="flex-1 p-6 lg:p-10 overflow-x-hidden relative">
          {/* Subtle background glow effect */}
          {darkMode && (
            <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none -z-10 mix-blend-screen" />
          )}
          
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>

      </div>
    </div>
  );
}
