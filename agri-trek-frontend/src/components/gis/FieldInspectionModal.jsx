import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Maximize2, Camera, Plane, Droplet, Sprout, ShieldAlert, Cpu, Globe } from 'lucide-react';
import { ReactPhotoSphereViewer } from 'react-photo-sphere-viewer';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import * as turf from '@turf/turf';

const GallerySection = ({ title, icon, images }) => {
  if (!images || images.length === 0) return null;
  return (
    <div className="mb-8">
      <h3 className="text-white font-bold mb-4 flex items-center gap-2">
        {icon} {title}
      </h3>
      <Swiper
        modules={[Navigation, Pagination]}
        spaceBetween={15}
        slidesPerView={1.5}
        navigation
        pagination={{ clickable: true }}
        breakpoints={{
          640: { slidesPerView: 2.5 },
          1024: { slidesPerView: 3.5 }
        }}
        className="pb-10"
      >
        {images.map((src, i) => (
          <SwiperSlide key={i}>
            <div className="w-full h-48 rounded-xl overflow-hidden border border-white/10 group relative">
              <img src={src} alt={`${title} ${i}`} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Maximize2 className="text-white w-6 h-6" />
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

const FieldInspectionModal = ({ isOpen, onClose, landData }) => {
  if (!isOpen) return null;

  // Calculate center from coordinates for satellite view
  let centerLat = 20.5937;
  let centerLng = 78.9629;
  let calculatedArea = 0;

  if (landData?.polygon_coordinates?.length > 2) {
      centerLat = landData.polygon_coordinates[0].lat;
      centerLng = landData.polygon_coordinates[0].lng;
      try {
        const turfPoints = landData.polygon_coordinates.map(p => [p.lng, p.lat]);
        turfPoints.push([landData.polygon_coordinates[0].lng, landData.polygon_coordinates[0].lat]); 
        const polygon = turf.polygon([turfPoints]);
        const areaSqMeters = turf.area(polygon);
        calculatedArea = (areaSqMeters * 0.000247105).toFixed(2);
      } catch(e) {}
  }

  const hasPanorama = landData?.panorama_images && landData.panorama_images.length > 0;
  const panoramaSrc = hasPanorama ? landData.panorama_images[0] : 'https://images.unsplash.com/photo-1598514982205-f36b96d1e8d4?q=80&w=2000&auto=format&fit=crop';

  // Dynamic AI Calculations
  let healthScore = 70;
  if (landData?.soil_fertility === 'High') healthScore += 15;
  else if (landData?.soil_fertility === 'Medium') healthScore += 5;
  if (landData?.water_availability === 'Abundant') healthScore += 10;
  else if (landData?.water_availability === 'Moderate') healthScore += 5;
  if (landData?.farming_type === 'Organic') healthScore += 5;

  let clusterType = "";
  if (landData?.current_crop) {
     clusterType += landData.current_crop + " ";
  } else if (landData?.farming_type) {
     clusterType += landData.farming_type + " ";
  } else {
     clusterType += "High-Yield ";
  }

  if (landData?.irrigation_type === 'Drip' || landData?.irrigation_type === 'Sprinkler') {
     clusterType += "Precision Zone";
  } else {
     clusterType += "Agri Zone";
  }

  // Canvas Ref for Drone Animation
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    const updateSize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    updateSize();
    window.addEventListener('resize', updateSize);

    let animationFrameId;
    let t = 0;

    const generateZigZag = () => {
      const path = [];
      const steps = 6;
      const startY = canvas.height * 0.2;
      const endY = canvas.height * 0.8;
      const stepY = (endY - startY) / steps;

      for (let i = 0; i <= steps; i++) {
        const y = startY + (i * stepY);
        if (i % 2 === 0) {
          path.push({ x: canvas.width * 0.2, y });
          path.push({ x: canvas.width * 0.8, y });
        } else {
          path.push({ x: canvas.width * 0.8, y });
          path.push({ x: canvas.width * 0.2, y });
        }
      }
      return path;
    };

    const path = generateZigZag();

    const getInterpolatedPoint = (path, t) => {
      const totalDist = t * (path.length - 1);
      const index = Math.floor(totalDist);
      const remainder = totalDist - index;
      if (index >= path.length - 1) return path[path.length - 1];
      const p1 = path[index];
      const p2 = path[index + 1];
      return {
        x: p1.x + (p2.x - p1.x) * remainder,
        y: p1.y + (p2.y - p1.y) * remainder
      };
    };

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 30) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 30) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
      }

      t += 0.002;
      if (t > 1) t = 0;

      const currentPoint = getInterpolatedPoint(path, t);
      
      ctx.beginPath();
      ctx.moveTo(path[0].x, path[0].y);
      for (let i = 0; i <= Math.floor(t * (path.length - 1)); i++) {
        ctx.lineTo(path[i].x, path[i].y);
      }
      ctx.lineTo(currentPoint.x, currentPoint.y);
      ctx.strokeStyle = 'rgba(78, 222, 163, 0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(currentPoint.x, currentPoint.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#10b981';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(currentPoint.x, currentPoint.y, 15 + Math.sin(t * 50) * 5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.5)';
      ctx.stroke();

      animationFrameId = requestAnimationFrame(render);
    };

    render();
    return () => {
      window.removeEventListener('resize', updateSize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6">
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          exit={{ opacity: 0 }} 
          className="absolute inset-0 bg-[#0d0e10]/90 backdrop-blur-md"
          onClick={onClose}
        />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-6xl max-h-[95vh] bg-[#1b1c1e] border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="flex justify-between items-center p-6 border-b border-white/10 bg-[#1b1c1e] z-20">
            <div>
              <h2 className="text-2xl font-black text-white flex items-center gap-3">
                {landData?.title || 'Field Inspection'}
                <span className="text-xs font-bold bg-primary/20 text-primary px-2 py-1 rounded border border-primary/30 uppercase">
                  AI Inspected
                </span>
              </h2>
              <p className="text-gray-400 text-sm flex items-center gap-1 mt-1">
                <MapPin size={14} /> {centerLat.toFixed(4)}, {centerLng.toFixed(4)}
              </p>
            </div>
            <button onClick={onClose} className="p-2 bg-white/5 hover:bg-white/10 text-white rounded-full transition-colors">
              <X size={20} />
            </button>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-hide">
            
            {/* Top Section: Satellite & Analytics */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
              
              {/* Satellite Mini Map */}
              <div className="lg:col-span-1 rounded-xl overflow-hidden border border-white/10 relative h-[250px]">
                <img 
                   src={`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/16/${Math.floor((centerLat + 90) / 180 * Math.pow(2, 16))}/${Math.floor((centerLng + 180) / 360 * Math.pow(2, 16))}`} 
                   alt="Satellite Environment" 
                   className="w-full h-full object-cover"
                   onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80'; }}
                />
                <div className="absolute bottom-3 left-3 bg-[#0d0e10]/80 backdrop-blur border border-white/10 rounded-lg p-3">
                   <div className="text-[10px] text-gray-400 font-bold uppercase mb-1">Total GIS Area</div>
                   <div className="text-2xl font-black text-primary">{calculatedArea || landData?.area_acres || 0} <span className="text-sm text-white">Acres</span></div>
                </div>
              </div>

              {/* Analytics Cards */}
              <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-4">
                 <div className="bg-[#0d0e10] rounded-xl border border-white/10 p-4 flex flex-col justify-center">
                    <Sprout className="text-green-500 mb-2" size={24} />
                    <span className="text-[10px] text-gray-500 font-bold uppercase">Primary Crop</span>
                    <span className="text-white font-bold">{landData?.current_crop || 'Unknown'}</span>
                 </div>
                 <div className="bg-[#0d0e10] rounded-xl border border-white/10 p-4 flex flex-col justify-center">
                    <Droplet className="text-blue-500 mb-2" size={24} />
                    <span className="text-[10px] text-gray-500 font-bold uppercase">Irrigation</span>
                    <span className="text-white font-bold">{landData?.irrigation_type || 'Rainfed'}</span>
                 </div>
                 <div className="bg-[#0d0e10] rounded-xl border border-white/10 p-4 flex flex-col justify-center">
                    <ShieldAlert className={`${healthScore > 80 ? 'text-green-500' : 'text-yellow-500'} mb-2`} size={24} />
                    <span className="text-[10px] text-gray-500 font-bold uppercase">Health Score</span>
                    <span className="text-white font-bold">{healthScore}%</span>
                 </div>
                 <div className="bg-[#0d0e10] rounded-xl border border-white/10 p-4 flex flex-col justify-center relative overflow-hidden">
                    <div className="absolute -right-4 -bottom-4 opacity-5"><Cpu size={64} /></div>
                    <Cpu className="text-purple-500 mb-2" size={24} />
                    <span className="text-[10px] text-gray-500 font-bold uppercase">AI Cluster Type</span>
                    <span className="text-white font-bold text-sm leading-tight">{clusterType}</span>
                 </div>
              </div>
            </div>

            {/* 360 Panorama Section */}
            <div className="px-6 mb-8">
               <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                 <Globe className="text-primary" /> 360° Field Simulation
               </h3>
               <div className="w-full h-[400px] rounded-2xl overflow-hidden border border-white/10 relative group">
                  <ReactPhotoSphereViewer 
                     src={panoramaSrc} 
                     height={'100%'} 
                     width={"100%"}
                     littlePlanet={false}
                     hideNavbarButton={true}
                  />
                  <div className="absolute top-4 right-4 bg-black/60 backdrop-blur px-3 py-1.5 rounded-lg text-xs font-bold text-white border border-white/20 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                     Drag to rotate
                  </div>
               </div>
            </div>

            {/* Dynamic Galleries & Drone Visualization */}
            <div className="px-6 pb-6">
               {/* Drone Trajectory Animation inside Modal */}
               <div className="mb-8 bg-[#0d0e10] border border-white/10 rounded-2xl overflow-hidden relative h-[200px]">
                  <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
                     <Plane className="text-primary w-4 h-4" />
                     <span className="text-xs font-mono text-primary font-bold bg-primary/10 px-2 py-1 rounded border border-primary/20">LIVE AERIAL TRAJECTORY</span>
                  </div>
                  <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0d0e10] via-transparent to-transparent pointer-events-none"></div>
                  <div className="absolute bottom-4 left-4 right-4 text-center">
                     <p className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Simulating Drone Scan Path Over Specified GIS Polygon</p>
                  </div>
               </div>

               <GallerySection title="Crop & Farm Level" icon={<Camera className="text-green-400" />} images={landData?.farm_images} />
               <GallerySection title="Drone Aerial Scans" icon={<Plane className="text-blue-400" />} images={landData?.drone_images} />
               <GallerySection title="Irrigation Infrastructure" icon={<Droplet className="text-cyan-400" />} images={landData?.irrigation_images} />
               
               {/* If no images uploaded anywhere, show a placeholder section so the user sees the demo format */}
               {(!landData?.farm_images?.length && !landData?.drone_images?.length && !landData?.irrigation_images?.length) && (
                 <div className="bg-white/5 border border-white/10 rounded-xl p-8 text-center border-dashed">
                   <p className="text-gray-400 text-sm">Upload farm, drone, and irrigation images during registration to unlock the interactive swipe galleries here.</p>
                 </div>
               )}
            </div>

          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default FieldInspectionModal;
