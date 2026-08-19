import React, { useState } from 'react';
import { MapContainer, TileLayer, Polygon, Marker, Popup, Circle, FeatureGroup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { motion } from 'framer-motion';
import { Map as MapIcon, Layers, Target, Droplets, Zap, Activity } from 'lucide-react';
import { useCachedFetch } from '../../hooks/useCachedFetch';
import api from '../../services/api';

// Fix for React-Leaflet default marker icons not showing up due to bundler path issues
let DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconAnchor: [12, 41],
    popupAnchor: [1, -34]
});
L.Marker.prototype.options.icon = DefaultIcon;

const defaultCenter = [22.9734, 78.6569]; // Center of India

export default function GisIntelligencePage() {
  const [activeLayer, setActiveLayer] = useState('all');
  const [selectedLand, setSelectedLand] = useState(null);
  const [insights, setInsights] = useState(null);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const { data, loading } = useCachedFetch('/api/farmer/gis-data');

  const clusters = data?.clusters || [];
  const drones = data?.drones || [];
  
  const mapCenter = clusters.length > 0 ? [clusters[0].lat, clusters[0].lng] : defaultCenter;

  const handlePolygonClick = async (cluster) => {
    setSelectedLand(cluster);
    setLoadingInsights(true);
    setInsights(null);
    try {
      const response = await api.get(`/api/farmer/lands/${cluster.land_id}/insights`);
      if (response.data.success) {
         setInsights(response.data.data);
      }
    } catch (error) {
      console.error("Failed to load insights");
    } finally {
      setLoadingInsights(false);
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-green-600 mb-2 flex items-center gap-3">
            <MapIcon className="text-emerald-500" size={32} />
            GIS Intelligence Monitoring
          </h1>
          <p className="text-gray-500 dark:text-gray-400">Nationwide land mapping, cluster visualization, and real-time aerial overlays.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1 min-h-[600px]">
        {/* Controls Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {selectedLand ? (
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-emerald-500/50 rounded-3xl p-6 shadow-[0_0_30px_rgba(16,185,129,0.15)] relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-emerald-600"></div>
              
              <div className="flex justify-between items-start mb-4">
                 <h3 className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-2">
                   <Activity className="text-emerald-500" />
                   AI Insights
                 </h3>
                 <button onClick={() => setSelectedLand(null)} className="text-gray-400 hover:text-white">&times;</button>
              </div>
              
              <h4 className="text-md font-bold text-emerald-400 mb-2">{selectedLand.title || 'Land Plot'}</h4>
              
              {loadingInsights ? (
                 <div className="py-8 flex flex-col items-center justify-center space-y-3">
                    <div className="w-8 h-8 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin"></div>
                    <p className="text-sm text-emerald-500 font-bold animate-pulse">Running Spatial Analysis...</p>
                 </div>
              ) : insights ? (
                 <div className="space-y-4">
                    <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                       <p className="text-xs text-gray-400 uppercase tracking-wider font-bold mb-1">AI Health Score</p>
                       <div className="flex items-end gap-2">
                          <span className="text-4xl font-black text-white leading-none">{insights.ai_health_score}</span>
                          <span className="text-sm text-emerald-400 font-bold mb-1">/ 100</span>
                       </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                       <div className="bg-black/20 p-3 rounded-xl border border-white/5">
                          <p className="text-xs text-gray-400">Soil Type</p>
                          <p className="font-bold text-white text-sm">{insights.soil_analysis.type}</p>
                       </div>
                       <div className="bg-black/20 p-3 rounded-xl border border-white/5">
                          <p className="text-xs text-gray-400">pH Level</p>
                          <p className="font-bold text-white text-sm">{insights.soil_analysis.ph_level}</p>
                       </div>
                    </div>
                    
                    <div className="bg-emerald-900/20 p-4 rounded-xl border border-emerald-500/20">
                       <p className="text-xs text-emerald-400 font-bold uppercase tracking-wider mb-2">Crop Intelligence</p>
                       <div className="flex justify-between items-center bg-black/20 rounded-lg p-2 border border-white/5">
                          <span className="text-sm text-white font-bold">{insights.crop_intelligence.recommended_crop}</span>
                          <span className="text-xs text-emerald-500">&rarr;</span>
                          <span className="text-sm text-white font-bold">{insights.crop_intelligence.suggested_rotation}</span>
                       </div>
                       <div className="mt-3 flex justify-between text-xs">
                          <span className="text-gray-400">Proj. Yield:</span>
                          <span className="text-white font-bold">{insights.crop_intelligence.expected_yield_tons} Tons/Acre</span>
                       </div>
                    </div>
                    
                    <div className="bg-blue-900/10 p-3 rounded-xl border border-blue-500/10">
                       <p className="text-xs text-blue-400 font-bold mb-1">Water Strategy</p>
                       <p className="text-sm text-white">{insights.water_management.irrigation_method} ({insights.water_management.water_requirement} Need)</p>
                    </div>
                    
                    <div className="p-3 bg-white/5 rounded-xl text-xs text-gray-300 italic leading-relaxed border border-white/5">
                       "{insights.summary}"
                    </div>
                 </div>
              ) : (
                 <div className="py-4 text-center text-red-400 text-sm">Failed to load insights.</div>
              )}
            </motion.div>
          ) : (
            <>
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-gray-200 dark:border-gray-800 rounded-3xl p-6 shadow-xl"
              >
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <Layers className="text-emerald-500" />
                  Map Overlays
                </h3>
                <div className="space-y-3">
                  <button onClick={() => setActiveLayer('all')} className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${activeLayer === 'all' ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
                    <span className="flex items-center gap-2"><MapIcon size={18} /> Global View</span>
                    {activeLayer === 'all' && <div className="w-2 h-2 rounded-full bg-emerald-500" />}
                  </button>
                  <button onClick={() => setActiveLayer('yield')} className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${activeLayer === 'yield' ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
                    <span className="flex items-center gap-2"><Zap size={18} /> Productivity Zones</span>
                    {activeLayer === 'yield' && <div className="w-2 h-2 rounded-full bg-emerald-500" />}
                  </button>
                  <button onClick={() => setActiveLayer('irrigation')} className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${activeLayer === 'irrigation' ? 'border-blue-500 bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400' : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
                    <span className="flex items-center gap-2"><Droplets size={18} /> Irrigation Efficiency</span>
                    {activeLayer === 'irrigation' && <div className="w-2 h-2 rounded-full bg-blue-500" />}
                  </button>
                </div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-gray-200 dark:border-gray-800 rounded-3xl p-6 shadow-xl"
              >
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Legend</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full bg-emerald-500/20 border border-emerald-500" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">High Productivity</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full bg-red-500/20 border border-red-500" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">Critical Risk</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full bg-blue-500/20 border border-blue-500" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">Optimal Irrigation</span>
                  </div>
                </div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-gray-200 dark:border-gray-800 rounded-3xl p-6 shadow-xl"
              >
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">My Land Plots</h3>
                {clusters.length === 0 ? (
                   <p className="text-sm text-gray-400">No lands registered yet.</p>
                ) : (
                   <div className="space-y-3">
                     {clusters.map((cluster, idx) => (
                        <div key={idx} className="bg-[#0d0e10] border border-white/10 rounded-xl p-3 flex flex-col gap-2">
                           <div>
                              <p className="text-white font-bold text-sm">{cluster.title || 'Land Plot'}</p>
                              <p className="text-xs text-gray-400">Lat: {cluster.lat.toFixed(4)}, Lng: {cluster.lng.toFixed(4)}</p>
                           </div>
                           <div className="flex gap-2 mt-2">
                              <button onClick={() => handlePolygonClick(cluster)} className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold rounded-lg transition-colors flex items-center justify-center gap-1">
                                 <Activity size={12} /> Insights
                              </button>
                              <a href={`https://www.google.com/maps/place/${cluster.lat},${cluster.lng}/@${cluster.lat},${cluster.lng},20z/data=!3m1!1e3`} target="_blank" rel="noopener noreferrer" className="flex-1 py-2 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold rounded-lg transition-colors flex items-center justify-center gap-1">
                                 <Target size={12} /> Live Satellite
                              </a>
                           </div>
                        </div>
                     ))}
                   </div>
                )}
              </motion.div>
            </>
          )}
        </div>

        {/* Map Area */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="lg:col-span-3 bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-2xl relative z-0 h-full min-h-[500px]"
        >
          {/* Neon glow effect on map container edges */}
          <div className="absolute inset-0 border-2 border-emerald-500/20 rounded-3xl pointer-events-none z-10 mix-blend-screen shadow-[inset_0_0_50px_rgba(16,185,129,0.1)]"></div>
          
          <MapContainer key={`${mapCenter[0]}-${mapCenter[1]}`} center={mapCenter} zoom={clusters.length > 0 ? 14 : 5} className="w-full h-full z-0" scrollWheelZoom={false}>
            {/* Using Google Maps Hybrid (Satellite + Labels) for high performance and precision */}
            <TileLayer
              attribution='&copy; Google Maps'
              url="https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
              maxZoom={20}
            />
            
            {/* Render Clusters */}
            {clusters.map((cluster, idx) => {
              // Creating a simple square bounds from a single point for visualization
              const offset = (cluster.radius || 500) / 111000; // approximate degrees
              const bounds = [
                  [cluster.lat - offset, cluster.lng - offset],
                  [cluster.lat + offset, cluster.lng - offset],
                  [cluster.lat + offset, cluster.lng + offset],
                  [cluster.lat - offset, cluster.lng + offset]
              ];
              
              // Helper to generate a 4x4 heatmap grid for the cluster
              const generateHeatmapGrid = (baseScore, type) => {
                  const grid = [];
                  const steps = 4;
                  const stepOffset = (offset * 2) / steps;
                  const startLat = cluster.lat - offset;
                  const startLng = cluster.lng - offset;

                  for (let i = 0; i < steps; i++) {
                      for (let j = 0; j < steps; j++) {
                          let localScore = baseScore + (Math.random() * 30 - 15);
                          if (localScore > 100) localScore = 100;
                          if (localScore < 0) localScore = 0;

                          let color = '#10b981';
                          if (type === 'yield') {
                              if (localScore >= 80) color = '#10b981';
                              else if (localScore >= 50) color = '#f59e0b';
                              else color = '#ef4444';
                          } else if (type === 'irrigation') {
                              if (localScore >= 75) color = '#3b82f6';
                              else if (localScore >= 50) color = '#6366f1';
                              else color = '#ef4444';
                          }

                          const subLat = startLat + i * stepOffset;
                          const subLng = startLng + j * stepOffset;
                          
                          grid.push({
                              bounds: [
                                  [subLat, subLng],
                                  [subLat + stepOffset, subLng],
                                  [subLat + stepOffset, subLng + stepOffset],
                                  [subLat, subLng + stepOffset]
                              ],
                              color
                          });
                      }
                  }
                  return grid;
              };
              
              let color = '#10b981'; // Default Global emerald
              let label = cluster.title || 'Land Plot';
              let statDisplay = '';
              
              if (activeLayer === 'yield') {
                  const score = cluster.productivity_score || 75;
                  if (score >= 80) color = '#10b981'; // Emerald
                  else if (score >= 50) color = '#f59e0b'; // Amber
                  else color = '#ef4444'; // Red
                  statDisplay = `Productivity Score: ${score}/100`;
              } else if (activeLayer === 'irrigation') {
                  const eff = cluster.irrigation_efficiency || 70;
                  if (eff >= 75) color = '#3b82f6'; // Blue
                  else if (eff >= 50) color = '#6366f1'; // Indigo
                  else color = '#ef4444'; // Red
                  statDisplay = `Irrigation Efficiency: ${eff}%`;
              } else {
                  // Global / All view
                  if (cluster.type === 'low_yield') color = '#ef4444';
                  else if (cluster.type === 'medium_yield') color = '#f59e0b';
                  statDisplay = `Yield Type: ${cluster.type ? cluster.type.replace('_', ' ') : 'Unknown'}`;
              }

              if (activeLayer === 'yield' || activeLayer === 'irrigation') {
                  const baseScore = activeLayer === 'yield' ? (cluster.productivity_score || 75) : (cluster.irrigation_efficiency || 70);
                  const heatmap = generateHeatmapGrid(baseScore, activeLayer);
                  
                  return (
                      <FeatureGroup key={cluster.land_id || idx} eventHandlers={{ click: () => handlePolygonClick(cluster) }}>
                          {/* Main Boundary Outline */}
                          <Polygon positions={bounds} pathOptions={{ color: '#ffffff', fillOpacity: 0, weight: 2, dashArray: '5,5' }} />
                          
                          {/* Heatmap cells */}
                          {heatmap.map((cell, cellIdx) => (
                              <Polygon 
                                  key={`cell-${cellIdx}`} 
                                  positions={cell.bounds} 
                                  pathOptions={{ color: cell.color, fillColor: cell.color, fillOpacity: 0.5, weight: 0 }} 
                              />
                          ))}
                          
                          <Popup>
                              <div className="text-center p-1 cursor-pointer">
                                  <strong className="block text-gray-800 mb-1">{label}</strong>
                                  <span className="text-xs bg-gray-100 px-2 py-1 rounded border capitalize text-gray-800">{statDisplay}</span>
                                  <p className="text-[10px] text-emerald-600 mt-2 font-bold">Click to view AI Insights</p>
                              </div>
                          </Popup>
                      </FeatureGroup>
                  );
              }

              return (
                <Polygon 
                  key={cluster.land_id || idx} 
                  positions={bounds} 
                  eventHandlers={{
                     click: () => handlePolygonClick(cluster),
                  }}
                  pathOptions={{ 
                    color: color, 
                    fillColor: color, 
                    fillOpacity: 0.35, 
                    weight: selectedLand?.land_id === cluster.land_id ? 4 : 2,
                    dashArray: '5, 5'
                  }}
                >
                  <Popup>
                    <div className="text-center p-1 cursor-pointer">
                      <strong className="block text-gray-800 mb-1">{label}</strong>
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded border capitalize text-gray-800">{statDisplay}</span>
                      <p className="text-[10px] text-emerald-600 mt-2 font-bold">Click to view AI Insights</p>
                    </div>
                  </Popup>
                </Polygon>
              );
            })}

          </MapContainer>
        </motion.div>
      </div>
    </div>
  );
}
