import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plane, Navigation, Battery, Wifi, AlertTriangle, Eye, Video, Map, Target } from 'lucide-react';
import api from '../../services/api';

export default function DroneMonitoringPage() {
  const [drones, setDrones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeDrone, setActiveDrone] = useState(null);
  const [deploying, setDeploying] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchDrones = async () => {
      try {
        // We'll use direct api call instead of useCachedFetch for polling
        const res = await api.get('/api/superadmin/drone-data');
        if (isMounted) {
          const droneData = res.data.data || res.data;
          setDrones(droneData);
          if (droneData.length > 0 && !activeDrone) {
            setActiveDrone(droneData[0]);
          } else if (activeDrone) {
            // Update active drone with new telemetry
            const updated = droneData.find(d => d.id === activeDrone.id);
            if (updated) setActiveDrone(updated);
          }
          setLoading(false);
        }
      } catch (err) {
        console.error("Failed to fetch drones:", err);
        if (isMounted) setLoading(false);
      }
    };

    fetchDrones();
    const interval = setInterval(fetchDrones, 2500); // Poll every 2.5s for real-time feel
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [activeDrone]);

  const handleDeployFleet = () => {
    setDeploying(true);
    setTimeout(() => {
      alert("Fleet deployed successfully to designated clusters!");
      setDeploying(false);
    }, 1500);
  };

  const handleEmergencyRecall = () => {
    if(window.confirm("Are you sure you want to recall all drones? This will abort all scanning missions.")) {
      alert("Emergency override engaged. All drones are returning to base.");
    }
  };

  if (loading) {
    return <div className="flex h-full items-center justify-center text-emerald-500">Loading Drone Data...</div>;
  }

  if (!activeDrone) {
    return <div className="flex h-full items-center justify-center text-gray-500">No Active Drones</div>;
  }

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-green-600 mb-2 flex items-center gap-3">
            <Plane className="text-emerald-500" size={32} />
            Drone & Trajectory Control
          </h1>
          <p className="text-gray-500 dark:text-gray-400">Live aerial object tracking, scanning visualization, and route analysis.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleEmergencyRecall}
            className="bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white px-5 py-2.5 rounded-xl font-medium transition-colors border border-red-500/20">
            Emergency Recall All
          </button>
          <button 
            onClick={handleDeployFleet}
            disabled={deploying}
            className="bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-lg shadow-emerald-500/30 flex items-center gap-2">
            <Navigation size={18} /> {deploying ? 'Deploying...' : 'Deploy Fleet'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1 min-h-[600px]">
        
        {/* Drone List */}
        <div className="lg:col-span-1 space-y-4">
          {drones.map((drone) => (
            <motion.div 
              key={drone.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveDrone(drone)}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                activeDrone.id === drone.id 
                  ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-500' 
                  : 'bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-gray-200 dark:border-gray-800 hover:border-emerald-300'
              }`}
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2">
                  <div className={`p-2 rounded-lg ${
                    drone.status === 'Scanning' ? 'bg-blue-500/20 text-blue-500' :
                    drone.status === 'Returning' ? 'bg-orange-500/20 text-orange-500' :
                    'bg-emerald-500/20 text-emerald-500'
                  }`}>
                    <Plane size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">{drone.id}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{drone.task}</p>
                  </div>
                </div>
                <div className={`w-2.5 h-2.5 rounded-full ${
                  drone.status === 'Scanning' ? 'bg-blue-500 animate-pulse' :
                  drone.status === 'Returning' ? 'bg-orange-500' :
                  'bg-emerald-500'
                }`} />
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                  <Battery size={14} className={drone.battery < 20 ? 'text-red-500' : 'text-emerald-500'} />
                  {drone.battery}%
                </div>
                <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                  <Wifi size={14} className={drone.signal === 'Weak' ? 'text-red-500' : 'text-blue-500'} />
                  {drone.signal}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Live Simulation / Video Feed */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          <div className="bg-gray-900 rounded-3xl border border-gray-800 overflow-hidden shadow-2xl relative flex-1 min-h-[400px]">
            {/* Simulation Overlay layer */}
            <div className="absolute top-4 left-4 z-20 flex gap-2">
              <span className="bg-black/50 backdrop-blur-md text-white text-xs font-mono px-3 py-1.5 rounded flex items-center gap-2 border border-white/10">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                LIVE SIMULATION : {activeDrone.id}
              </span>
            </div>

            {/* Mock Map / Trajectory Background */}
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1586053226626-d621cc1e9389?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')] bg-cover bg-center opacity-40"></div>
            
            {/* Grid overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.1)_1px,transparent_1px)] bg-[size:40px_40px]"></div>

            {/* Animated Trajectory Path */}
            <svg className="absolute inset-0 w-full h-full z-10 pointer-events-none" preserveAspectRatio="none">
              <motion.path 
                d="M 100,300 C 200,100 400,100 500,250 S 700,400 800,200" 
                stroke="rgba(16, 185, 129, 0.5)" 
                strokeWidth="4" 
                strokeDasharray="10 10"
                fill="none"
              />
              <motion.circle 
                r="6" 
                fill="#10b981" 
                initial={{ cx: 100, cy: 300 }}
                animate={{ 
                  cx: [100, 200, 400, 500, 700, 800], 
                  cy: [300, 100, 100, 250, 400, 200] 
                }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              />
              {/* Scan cone */}
              <motion.polygon 
                points="0,0 -50,150 50,150"
                fill="rgba(16, 185, 129, 0.15)"
                initial={{ x: 100, y: 300, rotate: 0 }}
                animate={{ 
                  x: [100, 200, 400, 500, 700, 800], 
                  y: [300, 100, 100, 250, 400, 200],
                  rotate: [45, 0, -45, 0, 45, -45]
                }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              />
            </svg>

            {/* HUD Elements */}
            <div className="absolute bottom-6 left-6 z-20 bg-black/60 backdrop-blur-md rounded-xl p-4 border border-emerald-500/30 text-emerald-400 font-mono text-sm">
              <div className="flex flex-col gap-2">
                <div className="flex justify-between gap-8">
                  <span>ALTITUDE</span>
                  <span>{activeDrone.altitude}</span>
                </div>
                <div className="flex justify-between gap-8">
                  <span>SPEED</span>
                  <span>{activeDrone.speed}</span>
                </div>
                <div className="flex justify-between gap-8">
                  <span>PITCH</span>
                  <span>+2.4°</span>
                </div>
              </div>
            </div>

            <div className="absolute bottom-6 right-6 z-20 flex gap-3">
              <button className="p-3 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-white hover:bg-emerald-500 hover:border-emerald-500 transition-colors">
                <Video size={20} />
              </button>
              <button className="p-3 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-white hover:bg-emerald-500 hover:border-emerald-500 transition-colors">
                <Eye size={20} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-gray-200 dark:border-gray-800 rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Scanned Area</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">1,240 Acres</p>
                </div>
                <Map size={32} className="text-emerald-500 opacity-50" />
             </div>
             <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-gray-200 dark:border-gray-800 rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Objects Detected</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">14 Clusters</p>
                </div>
                <Target size={32} className="text-blue-500 opacity-50" />
             </div>
             <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-gray-200 dark:border-gray-800 rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Alerts</p>
                  <p className="text-2xl font-bold text-red-500">2 Warnings</p>
                </div>
                <AlertTriangle size={32} className="text-red-500 opacity-50" />
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
