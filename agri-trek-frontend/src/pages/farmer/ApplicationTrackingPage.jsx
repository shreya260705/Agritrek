import React, { useState, useEffect } from 'react';
import { ArrowLeft, Clock, CheckCircle, XCircle, FileText, Loader2, Upload, Download, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import api from '../../services/api';

const ApplicationTrackingPage = () => {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Resubmit Modal State
  const [isResubmitModalOpen, setIsResubmitModalOpen] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Expanded Accodion State
  const [expandedApps, setExpandedApps] = useState({});

  const toggleExpand = (id) => {
    setExpandedApps(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const fetchApps = async () => {
    try {
      const response = await api.get('/api/farmer/applications');
      if (response.data.success && response.data.data.length > 0) {
        setApplications(response.data.data);
      } else {
         setApplications([]);
      }
    } catch (error) {
      toast.error('Failed to load applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApps();
  }, []);
  // Initialize first app as expanded
  useEffect(() => {
    if (applications.length > 0 && Object.keys(expandedApps).length === 0) {
      setExpandedApps({ [applications[0]._id]: true });
    }
  }, [applications]);

  const handleDownloadLetter = async (appId) => {
    try {
      toast.info("Generating your approval letter...");
      const response = await api.get(`/api/schemes/applications/${appId}/download-letter`, {
        responseType: 'blob', // Important for downloading files
      });

      // Create a URL for the blob and trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Scheme_Approval_Letter_${appId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      
      toast.success("Download started!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to download approval letter. Please try again.");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/30';
      case 'rejected': return 'text-red-500 bg-red-500/10 border-red-500/30';
      case 'under_review': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/30';
      case 'need_changes': return 'text-orange-500 bg-orange-500/10 border-orange-500/30';
      case 'resubmitted': return 'text-blue-500 bg-blue-500/10 border-blue-500/30';
      case 'submitted': return 'text-blue-500 bg-blue-500/10 border-blue-500/30';
      default: return 'text-gray-500 bg-gray-500/10 border-gray-500/30';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved': return <CheckCircle size={20} className="text-emerald-500" />;
      case 'rejected': return <XCircle size={20} className="text-red-500" />;
      case 'under_review': return <Clock size={20} className="text-yellow-500 animate-pulse" />;
      case 'need_changes': return <AlertTriangle size={20} className="text-orange-500 animate-pulse" />;
      case 'resubmitted': return <CheckCircle size={20} className="text-blue-500" />;
      case 'submitted': return <CheckCircle size={20} className="text-blue-500" />;
      default: return <Clock size={20} className="text-gray-500" />;
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
        const res = await api.post('/api/upload-document', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        if (res.data.success) {
            setDocuments([...documents, res.data.file_path]);
            toast.success("Document uploaded successfully");
        }
    } catch (err) {
        toast.error("Failed to upload document");
    } finally {
        setUploading(false);
    }
  };

  const handleResubmit = async () => {
    if (documents.length === 0) {
      toast.error('Please upload at least one updated document.');
      return;
    }
    setSubmitting(true);
    try {
      const response = await api.post(`/api/schemes/applications/${selectedApp._id || selectedApp.id}/resubmit`, {
        documents
      });
      if (response.data.success) {
        toast.success('Application resubmitted successfully!');
        setIsResubmitModalOpen(false);
        fetchApps();
      }
    } catch (error) {
      let errorMsg = 'Failed to resubmit application';
      if (error.response?.data?.errors) {
          errorMsg = Object.values(error.response.data.errors).flat().join(", ");
      } else if (error.response?.data?.message) {
          errorMsg = error.response.data.message;
      }
      toast.error(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const openResubmitModal = (app) => {
    setSelectedApp(app);
    setDocuments([]);
    setIsResubmitModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => navigate('/dashboard/schemes')}
          className="p-2 bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-gray-900 dark:text-white rounded-xl transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Application Tracking</h1>
          <p className="text-gray-500 dark:text-[#bbcabf] mt-1">Track the real-time status of your scheme applications.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 max-h-[calc(100vh-180px)] overflow-y-auto pr-2 custom-scrollbar">
        {loading ? (
           <div className="py-12 flex justify-center items-center">
             <Loader2 className="animate-spin text-primary" size={40} />
          </div>
        ) : applications.length === 0 ? (
           <div className="text-center py-12 bg-white dark:bg-[#1b1c1e] rounded-3xl border border-gray-200 dark:border-white/10">
              <FileText className="mx-auto text-gray-400 dark:text-gray-600 mb-4" size={48} />
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No Applications Found</h3>
              <p className="text-gray-500 dark:text-gray-400">You haven't applied for any schemes yet.</p>
              <button 
                onClick={() => navigate('/dashboard/schemes')}
                className="mt-6 px-6 py-2.5 bg-primary text-white rounded-xl font-bold hover:bg-[#3ecb90] transition-colors"
              >
                Browse Schemes
              </button>
           </div>
        ) : (
          applications.map((app, index) => (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              key={app._id || app.id || `app-${index}`}
              className="bg-white dark:bg-[#1b1c1e] border border-gray-200 dark:border-white/10 rounded-3xl p-6 md:p-8 shadow-sm relative overflow-hidden"
            >
              {app.status === 'need_changes' && (
                <div className="absolute top-0 left-0 w-full h-1 bg-orange-500"></div>
              )}
              {app.status === 'approved' && (
                <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500"></div>
              )}
              {app.status === 'rejected' && (
                <div className="absolute top-0 left-0 w-full h-1 bg-red-500"></div>
              )}

              <div 
                className="flex flex-col md:flex-row justify-between items-start md:items-center pb-2 gap-4 cursor-pointer"
                onClick={() => toggleExpand(app._id)}
              >
                <div className="flex items-center gap-4">
                   <div className="p-3 bg-gray-50 dark:bg-[#0d0e10] border border-gray-200 dark:border-white/5 rounded-xl text-primary">
                     <FileText size={28} />
                   </div>
                   <div>
                     <h3 className="text-xl font-bold text-gray-900 dark:text-white">{app.scheme?.title}</h3>
                     <p className="text-gray-500 dark:text-[#bbcabf] text-sm font-mono mt-1">APP ID: #{app.reference_number || app._id}</p>
                   </div>
                </div>
                
                <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                    <div className={`px-4 py-2 rounded-xl border flex items-center gap-2 font-bold capitalize tracking-wide ${getStatusColor(app.status)}`}>
                      {getStatusIcon(app.status)}
                      {app.status.replace('_', ' ')}
                    </div>
                    <button className="p-2 text-gray-400 hover:text-gray-700 dark:hover:text-white transition-colors bg-gray-100 dark:bg-gray-800 rounded-full">
                        {expandedApps[app._id] ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </button>
                </div>
              </div>

              <AnimatePresence>
                {expandedApps[app._id] && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="pt-6 border-t border-gray-200 dark:border-white/10 mt-4">
                      {/* Status Action Cards */}
                      {app.status === 'need_changes' && (
                        <div className="mb-8 bg-orange-50 dark:bg-orange-500/10 border border-orange-200 dark:border-orange-500/20 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                           <div>
                              <h4 className="font-bold text-orange-800 dark:text-orange-400 flex items-center gap-2"><AlertTriangle size={18} /> Action Required</h4>
                              <p className="text-orange-700 dark:text-orange-200/80 text-sm mt-1">{app.remarks || "Please update your application documents as requested by the admin."}</p>
                           </div>
                           <button 
                             onClick={(e) => { e.stopPropagation(); openResubmitModal(app); }}
                             className="whitespace-nowrap px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold transition-colors shadow-sm"
                           >
                             Edit & Resubmit
                           </button>
                        </div>
                      )}

                      {app.status === 'rejected' && (
                        <div className="mb-8 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                           <div>
                              <h4 className="font-bold text-red-800 dark:text-red-400 flex items-center gap-2"><XCircle size={18} /> Application Rejected</h4>
                              <p className="text-red-700 dark:text-red-200/80 text-sm mt-1">Reason: {app.rejection_reason || "Not eligible for this scheme."}</p>
                           </div>
                           <button 
                             onClick={(e) => { e.stopPropagation(); navigate('/dashboard/schemes'); }}
                             className="whitespace-nowrap px-5 py-2.5 bg-red-100 hover:bg-red-200 text-red-700 dark:bg-red-500/20 dark:text-red-400 dark:hover:bg-red-500/30 rounded-xl font-bold transition-colors"
                           >
                             Apply for Other Schemes
                           </button>
                        </div>
                      )}

                      {app.status === 'approved' && (
                        <div className="mb-8 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                           <div>
                              <h4 className="font-bold text-emerald-800 dark:text-emerald-400 flex items-center gap-2"><CheckCircle size={18} /> Approval Confirmed</h4>
                              <p className="text-emerald-700 dark:text-emerald-200/80 text-sm mt-1">Your application has been approved. You are now enrolled as a beneficiary.</p>
                           </div>
                           <button 
                             onClick={(e) => { e.stopPropagation(); handleDownloadLetter(app._id || app.id); }}
                             className="whitespace-nowrap px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center gap-2 transition-colors shadow-sm"
                           >
                             <Download size={18} /> Download Letter
                           </button>
                        </div>
                      )}

                       {/* Vertical Timeline */}
                       <div>
                         <h4 className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-4 uppercase tracking-wider">Status Timeline</h4>
                         <div className="relative pl-6 md:pl-8 space-y-8 before:absolute before:inset-0 before:ml-[1.15rem] md:before:ml-[1.65rem] before:-translate-x-px md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-primary/50 before:to-transparent">
                            {app.timeline && app.timeline.map((event, i) => (
                               <div key={i} className="relative flex items-start">
                                  {/* Timeline dot */}
                                  <div className={`absolute left-[-2.65rem] md:left-[-3.15rem] w-6 h-6 rounded-full border-4 border-white dark:border-[#1b1c1e] flex items-center justify-center
                                     ${i === app.timeline.length - 1 ? 'bg-primary animate-pulse' : 'bg-gray-300 dark:bg-gray-600'}`}>
                                  </div>
                                  
                                  <div className="bg-gray-50 dark:bg-[#0d0e10] border border-gray-200 dark:border-white/5 p-4 rounded-xl w-full">
                                     <div className="flex justify-between items-start mb-2">
                                        <h4 className="text-gray-900 dark:text-white font-bold capitalize">{event.status.replace('_', ' ')}</h4>
                                        <span className="text-xs text-gray-500 dark:text-[#bbcabf] font-mono">{new Date(event.timestamp || event.date).toLocaleString()}</span>
                                     </div>
                                     <p className="text-sm text-gray-600 dark:text-[#bbcabf]">{event.message || event.remarks || "Status updated."}</p>
                                  </div>
                               </div>
                            ))}
                         </div>
                       </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))
        )}
      </div>

      {/* Resubmit Modal */}
      <AnimatePresence>
        {isResubmitModalOpen && selectedApp && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col">
              <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Resubmit Application</h3>
                <button onClick={() => setIsResubmitModalOpen(false)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white transition-colors">
                   <XCircle size={24} />
                </button>
              </div>
              
              <div className="p-6 space-y-6">
                 <div className="bg-orange-50 dark:bg-orange-500/10 p-4 rounded-xl border border-orange-200 dark:border-orange-500/20">
                    <h4 className="font-bold text-orange-800 dark:text-orange-400 mb-1">Admin Feedback</h4>
                    <p className="text-sm text-orange-700 dark:text-orange-200/80">{selectedApp.remarks}</p>
                 </div>

                 <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Upload Updated Documents</label>
                    <div className="flex items-center gap-4">
                        <label className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-white/5 dark:hover:bg-white/10 text-gray-700 dark:text-gray-300 rounded-xl cursor-pointer transition-colors border border-gray-300 dark:border-white/10">
                            {uploading ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />}
                            <span className="text-sm font-medium">{uploading ? 'Uploading...' : 'Choose File'}</span>
                            <input type="file" className="hidden" onChange={handleFileUpload} disabled={uploading} />
                        </label>
                        <span className="text-xs text-gray-500">PDF, JPG, PNG (Max 5MB)</span>
                    </div>

                    {documents.length > 0 && (
                        <div className="mt-3 space-y-2">
                            {documents.map((doc, idx) => (
                                <div key={`doc-${idx}`} className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 p-2 rounded-lg">
                                    <CheckCircle size={16} />
                                    <span className="truncate max-w-xs">{(doc || '').split('/').pop()}</span>
                                </div>
                            ))}
                        </div>
                    )}
                 </div>
              </div>

              <div className="p-6 border-t border-gray-200 dark:border-gray-800 flex justify-end gap-3 bg-gray-50 dark:bg-gray-800/50">
                 <button onClick={() => setIsResubmitModalOpen(false)} className="px-5 py-2.5 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl font-bold transition-colors">
                   Cancel
                 </button>
                 <button onClick={handleResubmit} disabled={submitting || documents.length === 0} className="px-6 py-2.5 bg-primary hover:bg-[#3ecb90] text-white dark:text-[#003824] rounded-xl font-bold flex items-center gap-2 disabled:opacity-50 transition-colors">
                   {submitting ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle size={18} />} Submit Updates
                 </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ApplicationTrackingPage;
