import React, { useState, useEffect } from 'react';
import { Search, Filter, Loader2, CheckCircle, XCircle, MapPin, Eye, FileText, UploadCloud } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import api from '../../services/api';
import { toast } from 'react-toastify';

const LandVerificationPage = () => {
  const [lands, setLands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLand, setSelectedLand] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [actionRemarks, setActionRemarks] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (lands.length > 0 && location.state?.autoOpenLandId) {
      const landToOpen = lands.find(l => (l._id || l.id) === location.state.autoOpenLandId);
      if (landToOpen) {
         setSelectedLand(landToOpen);
         setActionRemarks(landToOpen.admin_remarks || '');
         setIsModalOpen(true);
      }
    }
  }, [lands, location.state]);

  const fetchLands = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/api/admin/land-verifications?status=${statusFilter}`);
      if (response.data.success) {
        setLands(response.data.data.data || response.data.data);
      }
    } catch (error) {
      toast.error('Failed to load land applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLands();
  }, [statusFilter]);

  const handleAction = async (status) => {
    setIsProcessing(true);
    try {
      const response = await api.put(`/api/admin/land-verifications/${selectedLand._id || selectedLand.id}/status`, {
        status,
        remarks: actionRemarks
      });
      if (response.data.success) {
        toast.success(`Land application ${status}!`);
        setIsModalOpen(false);
        fetchLands();
      }
    } catch (error) {
      toast.error('Action failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRequestDocs = async () => {
    setIsProcessing(true);
    try {
      const response = await api.post(`/api/admin/land-verifications/${selectedLand._id || selectedLand.id}/request-documents`, {
        admin_message: actionRemarks,
        requested_documents: ['Proof of Ownership', 'Recent Utility Bill'] // Example
      });
      if (response.data.success) {
        toast.success(`Document request sent to farmer!`);
        setIsModalOpen(false);
        fetchLands();
      }
    } catch (error) {
      toast.error('Failed to request documents.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Land Verification Management</h1>
          <p className="text-gray-500 dark:text-gray-400">Review, approve, or reject farmer land registrations.</p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-4 flex gap-4 items-center shadow-sm">
         <select 
           value={statusFilter} 
           onChange={(e) => setStatusFilter(e.target.value)}
           className="bg-gray-50 dark:bg-gray-800 border-none rounded-xl px-4 py-2 text-gray-900 dark:text-white focus:ring-emerald-500"
         >
           <option value="">All Statuses</option>
           <option value="under_verification">Pending / Under Verification</option>
           <option value="approved">Approved</option>
           <option value="rejected">Rejected</option>
         </select>
      </div>

      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-800">
                <th className="py-4 px-6 font-semibold text-sm text-gray-500 dark:text-gray-400">Land Title</th>
                <th className="py-4 px-6 font-semibold text-sm text-gray-500 dark:text-gray-400">Farmer</th>
                <th className="py-4 px-6 font-semibold text-sm text-gray-500 dark:text-gray-400">Area (Acres)</th>
                <th className="py-4 px-6 font-semibold text-sm text-gray-500 dark:text-gray-400">Status</th>
                <th className="py-4 px-6 font-semibold text-sm text-gray-500 dark:text-gray-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center">
                    <Loader2 className="animate-spin text-emerald-500 mx-auto" size={32} />
                  </td>
                </tr>
              ) : lands.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-gray-500 dark:text-gray-400">
                    No land applications found.
                  </td>
                </tr>
              ) : (
                lands.map((land) => (
                  <tr key={land._id || land.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/20 transition-colors">
                    <td className="py-4 px-6 text-gray-900 dark:text-white font-medium">{land.title}</td>
                    <td className="py-4 px-6 text-gray-600 dark:text-gray-300">{land.farmer?.name || 'Unknown'}</td>
                    <td className="py-4 px-6 text-gray-600 dark:text-gray-300">{land.area_acres}</td>
                    <td className="py-4 px-6">
                      <span className={`px-2.5 py-1 text-xs font-bold rounded-md capitalize 
                        ${land.status === 'approved' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400' : 
                          land.status === 'rejected' ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400' :
                          'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400'}`}>
                        {land.status?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button 
                        onClick={() => { setSelectedLand(land); setActionRemarks(land.admin_remarks || ''); setIsModalOpen(true); }}
                        className="text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 font-medium text-sm flex items-center justify-end gap-1 ml-auto"
                      >
                        <Eye size={16} /> Review
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && selectedLand && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
              <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
                <div>
                   <h3 className="text-xl font-bold text-gray-900 dark:text-white">Review Land Registration</h3>
                   <p className="text-sm text-gray-500 dark:text-gray-400">Application ID: {selectedLand._id}</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white">
                   <XCircle size={24} />
                </button>
              </div>
              
              <div className="p-6 overflow-y-auto space-y-6">
                <div className="grid grid-cols-2 gap-6">
                   <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-bold mb-1">Farmer Details</p>
                      <p className="font-medium text-gray-900 dark:text-white">{selectedLand.farmer?.name}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">{selectedLand.farmer?.email}</p>
                   </div>
                   <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-bold mb-1">Location Details</p>
                      <p className="font-medium text-gray-900 dark:text-white">{selectedLand.village}, {selectedLand.district}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">{selectedLand.state}</p>
                   </div>
                </div>
                
                <div className="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-4 border border-gray-200 dark:border-gray-800 grid grid-cols-2 gap-4">
                   <div>
                     <p className="text-xs text-gray-500 dark:text-gray-400">Area</p>
                     <p className="font-bold text-gray-900 dark:text-white">{selectedLand.area_acres} Acres</p>
                   </div>
                   <div>
                     <p className="text-xs text-gray-500 dark:text-gray-400">Water Availability</p>
                     <p className="font-bold text-gray-900 dark:text-white">{selectedLand.water_availability || 'N/A'}</p>
                   </div>
                   <div>
                     <p className="text-xs text-gray-500 dark:text-gray-400">Soil Type</p>
                     <p className="font-bold text-gray-900 dark:text-white">{selectedLand.soil_type || 'N/A'}</p>
                   </div>
                   <div>
                     <p className="text-xs text-gray-500 dark:text-gray-400">Crop</p>
                     <p className="font-bold text-gray-900 dark:text-white">{selectedLand.current_crop || 'N/A'}</p>
                   </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-800">
                   <h4 className="font-bold text-gray-900 dark:text-white">Uploaded Documents</h4>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {selectedLand.documents && selectedLand.documents.length > 0 ? (
                        selectedLand.documents.map((doc, idx) => (
                          <a key={idx} href={`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/storage/${doc.path}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl hover:border-emerald-500/50 transition-colors group">
                             <div className="bg-emerald-500/10 p-2 rounded-lg text-emerald-600 dark:text-emerald-400">
                                <FileText size={20} />
                             </div>
                             <div className="overflow-hidden">
                                <p className="text-sm font-semibold text-gray-900 dark:text-white truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">{doc.name || 'Document'}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">PDF / Image</p>
                             </div>
                          </a>
                        ))
                      ) : (
                        <p className="text-sm text-gray-500 dark:text-gray-400 col-span-2">No documents have been uploaded for this land.</p>
                      )}
                   </div>
                </div>

                <div>
                   <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Admin Remarks (Sent to Farmer)</label>
                   <textarea 
                     value={actionRemarks} 
                     onChange={(e) => setActionRemarks(e.target.value)} 
                     rows="3" 
                     placeholder="Enter reason for rejection or required documents..."
                     className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2 text-gray-900 dark:text-white focus:ring-emerald-500"
                   ></textarea>
                </div>
              </div>

              <div className="p-6 border-t border-gray-200 dark:border-gray-800 flex flex-wrap gap-3 justify-end bg-gray-50 dark:bg-gray-800/50 mt-auto">
                 <button 
                   onClick={() => handleRequestDocs()} 
                   disabled={isProcessing || !actionRemarks}
                   className="px-4 py-2 bg-orange-100 hover:bg-orange-200 dark:bg-orange-500/20 dark:hover:bg-orange-500/30 text-orange-700 dark:text-orange-400 rounded-lg font-bold flex items-center gap-2 disabled:opacity-50"
                 >
                   <UploadCloud size={18} /> Request Documents
                 </button>
                 <button 
                   onClick={() => handleAction('rejected')} 
                   disabled={isProcessing || !actionRemarks}
                   className="px-4 py-2 bg-red-100 hover:bg-red-200 dark:bg-red-500/20 dark:hover:bg-red-500/30 text-red-700 dark:text-red-400 rounded-lg font-bold disabled:opacity-50"
                 >
                   Reject Land
                 </button>
                 <button 
                   onClick={() => handleAction('approved')} 
                   disabled={isProcessing}
                   className="px-6 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg font-bold flex items-center gap-2 disabled:opacity-50"
                 >
                   <CheckCircle size={18} /> Approve Registration
                 </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LandVerificationPage;
