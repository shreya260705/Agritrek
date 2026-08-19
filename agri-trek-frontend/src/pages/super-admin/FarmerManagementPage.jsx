import React, { useState } from 'react';
import { Search, Filter, CheckCircle, XCircle, FileText, MapPin, X, Leaf, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { useCachedFetch } from '../../hooks/useCachedFetch';

export default function FarmerManagementPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFarmer, setSelectedFarmer] = useState(null);
  
  const { data: farmers = [], loading } = useCachedFetch('/api/superadmin/farmers');

  const filteredFarmers = (farmers || []).filter(farmer => 
    farmer.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    farmer.profile?.phone_number?.includes(searchTerm) ||
    farmer._id?.includes(searchTerm)
  );

  const handleFarmerStatusUpdate = async (farmerId, status) => {
    try {
      await api.put(`/api/superadmin/farmers/${farmerId}/status`, { status });
      setSelectedFarmer(prev => ({ ...prev, status }));
      toast.success(`Farmer marked as ${status}`);
      // Note: Full list refresh would require a mutate() function from the hook, 
      // but updating the modal state is enough for visual feedback
    } catch (err) {
      toast.error('Failed to update farmer status');
    }
  };

  const handleLandStatusUpdate = async (landId, status) => {
    try {
      await api.put(`/api/superadmin/lands/${landId}/status`, { status });
      setSelectedFarmer(prev => ({
        ...prev,
        lands: prev.lands.map(l => l._id === landId ? { ...l, status } : l)
      }));
      toast.success(`Land marked as ${status}`);
    } catch (err) {
      toast.error('Failed to update land status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-green-600 mb-2">
            Farmer Ecosystem
          </h1>
          <p className="text-gray-500 dark:text-gray-400">Oversee all registered farmers, land verification, and compliance.</p>
        </div>
      </div>

      <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-gray-200 dark:border-gray-800 rounded-3xl p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row items-center gap-4 mb-6">
          <div className="relative flex-1 w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Search by ID, Name or Phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl pl-10 pr-4 py-2.5 focus:ring-2 focus:ring-emerald-500 outline-none text-gray-900 dark:text-white transition-all"
            />
          </div>
          <button className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 px-4 py-2.5 rounded-xl font-medium transition-colors w-full sm:w-auto">
            <Filter size={20} />
            Filters
          </button>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <p className="text-center py-4 text-emerald-500">Loading farmers...</p>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800 text-sm text-gray-500 dark:text-gray-400 font-medium">
                  <th className="pb-4 pr-4">Farmer Info</th>
                  <th className="pb-4 pr-4">Location</th>
                  <th className="pb-4 pr-4 text-center">Lands Registered</th>
                  <th className="pb-4 pr-4 text-center">Status</th>
                  <th className="pb-4 pr-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800/50">
                {filteredFarmers.map((farmer, idx) => (
                  <motion.tr 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    key={farmer._id || farmer.id || idx} 
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors group"
                  >
                    <td className="py-4 pr-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-400 font-bold border border-gray-200 dark:border-gray-700 uppercase">
                          {farmer.name?.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">{farmer.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 flex gap-2">
                            <span>{farmer._id?.substring(0, 8)}</span> • <span>{farmer.profile?.phone_number || farmer.email}</span>
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 pr-4">
                      <span className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
                        <MapPin size={16} className="text-emerald-500" />
                        {farmer.profile?.state || 'Not specified'}
                      </span>
                    </td>
                    <td className="py-4 pr-4 text-center font-bold text-gray-900 dark:text-white">{farmer.lands?.length || 0}</td>
                    <td className="py-4 pr-4 text-center">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold
                        ${farmer.status === 'active' || farmer.status === 'verified' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400' : ''}
                        ${farmer.status === 'pending' || !farmer.status ? 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400' : ''}
                        ${farmer.status === 'rejected' ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400' : ''}
                      `}>
                        {(farmer.status === 'active' || farmer.status === 'verified') && <CheckCircle size={14} />}
                        {(farmer.status === 'pending' || !farmer.status) && <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />}
                        {farmer.status === 'rejected' && <XCircle size={14} />}
                        <span className="capitalize">{farmer.status || 'Pending'}</span>
                      </span>
                    </td>
                    <td className="py-4 pr-4">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => setSelectedFarmer(farmer)}
                          className="px-3 py-1.5 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-emerald-500 dark:hover:border-emerald-500 text-gray-700 dark:text-gray-300 rounded-lg transition-colors flex items-center gap-2"
                        >
                          <FileText size={16} />
                          View Details
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
                {filteredFarmers.length === 0 && (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-gray-500">No farmers found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Farmer Details Modal */}
      <AnimatePresence>
        {selectedFarmer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-gray-900 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden border border-gray-200 dark:border-gray-800 shadow-2xl flex flex-col"
            >
              <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between bg-gray-50 dark:bg-gray-800/50">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <User className="text-emerald-500" />
                  Farmer Details: {selectedFarmer.name}
                </h2>
                <button onClick={() => setSelectedFarmer(null)} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 p-1 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                  <X size={24} />
                </button>
              </div>

              <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-8">
                {/* Profile Information */}
                <div>
                    <div className="flex justify-between items-center border-b border-gray-200 dark:border-gray-800 pb-2 mb-4">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Profile Information</h3>
                    <div className="flex gap-2">
                      <button onClick={() => handleFarmerStatusUpdate(selectedFarmer._id || selectedFarmer.id, 'verified')} className="px-3 py-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-medium transition-colors">Verify</button>
                      <button onClick={() => handleFarmerStatusUpdate(selectedFarmer._id || selectedFarmer.id, 'rejected')} className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-colors">Reject</button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Email / ID</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{selectedFarmer.email}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Phone Number</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{selectedFarmer.profile?.phone_number || 'N/A'}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">State & District</p>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {selectedFarmer.profile?.state || 'N/A'} {selectedFarmer.profile?.district ? `, ${selectedFarmer.profile.district}` : ''}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Aadhar Number</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{selectedFarmer.profile?.aadhar_number || 'N/A'}</p>
                    </div>
                  </div>
                </div>

                {/* Registered Lands */}
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 border-b border-gray-200 dark:border-gray-800 pb-2 flex items-center gap-2">
                    <Leaf className="text-emerald-500" size={20} />
                    Registered Lands ({selectedFarmer.lands?.length || 0})
                  </h3>
                  {selectedFarmer.lands?.length > 0 ? (
                    <div className="space-y-4">
                      {selectedFarmer.lands.map(land => (
                        <div key={land._id} className="bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 hover:border-emerald-500/50 transition-colors">
                          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                            <div>
                              <h4 className="font-bold text-emerald-600 dark:text-emerald-400 text-lg mb-1">{land.title || 'Untitled Land'}</h4>
                              <p className="text-sm text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-1.5">
                                <MapPin size={14} />
                                {land.village}, {land.district}, {land.state}
                              </p>
                              
                              <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm mt-4">
                                <div className="flex justify-between border-b border-gray-200 dark:border-gray-700/50 pb-1">
                                  <span className="text-gray-500 dark:text-gray-400">Area:</span>
                                  <span className="font-semibold text-gray-900 dark:text-white">{land.area_acres} Acres</span>
                                </div>
                                <div className="flex justify-between border-b border-gray-200 dark:border-gray-700/50 pb-1">
                                  <span className="text-gray-500 dark:text-gray-400">Soil Type:</span>
                                  <span className="font-semibold text-gray-900 dark:text-white capitalize">{land.soil_type || 'N/A'}</span>
                                </div>
                                <div className="flex justify-between border-b border-gray-200 dark:border-gray-700/50 pb-1">
                                  <span className="text-gray-500 dark:text-gray-400">Current Crop:</span>
                                  <span className="font-semibold text-gray-900 dark:text-white">{land.current_crop || 'N/A'}</span>
                                </div>
                                <div className="flex justify-between border-b border-gray-200 dark:border-gray-700/50 pb-1">
                                  <span className="text-gray-500 dark:text-gray-400">Irrigation:</span>
                                  <span className="font-semibold text-gray-900 dark:text-white capitalize">{land.irrigation_type?.replace('_', ' ') || 'N/A'}</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex-shrink-0 flex flex-col items-end gap-2">
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold
                                  ${land.status === 'active' || land.status === 'verified' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400' : ''}
                                  ${land.status === 'pending' || !land.status ? 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400' : ''}
                                  ${land.status === 'rejected' ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400' : ''}
                                `}>
                                  Status: {land.status || 'Pending'}
                                </span>
                                <div className="flex gap-2 mt-2">
                                  <button onClick={() => handleLandStatusUpdate(land._id || land.id, 'verified')} className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 rounded-md transition-colors border border-emerald-200 dark:border-emerald-800" title="Verify Land"><CheckCircle size={16} /></button>
                                  <button onClick={() => handleLandStatusUpdate(land._id || land.id, 'rejected')} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-md transition-colors border border-red-200 dark:border-red-800" title="Reject Land"><XCircle size={16} /></button>
                                </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 text-center border border-gray-100 dark:border-gray-800">
                      This farmer has no registered lands yet.
                    </p>
                  )}
                </div>
              </div>
              
              <div className="p-6 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 flex justify-end">
                <button 
                  onClick={() => setSelectedFarmer(null)}
                  className="px-6 py-2.5 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 font-medium rounded-xl transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
