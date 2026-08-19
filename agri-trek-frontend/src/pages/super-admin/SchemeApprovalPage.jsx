import React, { useState, useEffect } from 'react';
import { Search, Filter, Loader2, CheckCircle, XCircle, FileText, Eye, Plus, Edit, Trash2, ShieldCheck, List } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';
import { toast } from 'react-toastify';

const SchemeApprovalPage = () => {
  const [activeTab, setActiveTab] = useState('applications'); // 'applications' or 'manage_schemes'
  
  // Applications State
  const [applications, setApplications] = useState([]);
  const [loadingApps, setLoadingApps] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [isAppModalOpen, setIsAppModalOpen] = useState(false);
  const [actionRemarks, setActionRemarks] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Schemes State
  const [schemes, setSchemes] = useState([]);
  const [loadingSchemes, setLoadingSchemes] = useState(true);
  const [isSchemeModalOpen, setIsSchemeModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedScheme, setSelectedScheme] = useState(null);
  
  // Scheme Form State
  const [schemeForm, setSchemeForm] = useState({
    title: '', provider: '', type: '', description: '',
    eligibility: '', benefits: '', budget_allocation: '',
    status: 'active', deadline: ''
  });

  // --- APPLICATIONS LOGIC ---
  const fetchApplications = async () => {
    setLoadingApps(true);
    try {
      const response = await api.get(`/api/admin/scheme-applications?status=${statusFilter}`);
      if (response.data.success) {
        setApplications(response.data.data.data || response.data.data);
      }
    } catch (error) {
      toast.error('Failed to load scheme applications.');
    } finally {
      setLoadingApps(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'applications') fetchApplications();
  }, [statusFilter, activeTab]);

  const handleAppAction = async (status) => {
    setIsProcessing(true);
    try {
      const payload = {
        status,
        remarks: actionRemarks
      };
      if (status === 'rejected') {
        payload.rejection_reason = actionRemarks;
      }
      const response = await api.put(`/api/admin/scheme-applications/${selectedApp._id || selectedApp.id}/status`, payload);
      if (response.data.success) {
        toast.success(`Application ${status}!`);
        setIsAppModalOpen(false);
        fetchApplications();
      }
    } catch (error) {
      let errorMsg = 'Action failed.';
      if (error.response?.data?.errors) {
          errorMsg = Object.values(error.response.data.errors).flat().join(", ");
      } else if (error.response?.data?.message) {
          errorMsg = error.response.data.message;
      }
      toast.error(errorMsg);
    } finally {
      setIsProcessing(false);
    }
  };

  // --- SCHEMES LOGIC ---
  const fetchSchemes = async () => {
    setLoadingSchemes(true);
    try {
      const response = await api.get('/api/admin/schemes');
      if (response.data.success) {
        setSchemes(response.data.data);
      }
    } catch (error) {
      toast.error('Failed to load schemes.');
    } finally {
      setLoadingSchemes(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'manage_schemes') fetchSchemes();
  }, [activeTab]);

  const handleOpenSchemeModal = (scheme = null) => {
    if (scheme) {
      setSchemeForm({
        ...scheme,
        eligibility: Array.isArray(scheme.eligibility) ? scheme.eligibility.join('\n') : scheme.eligibility_criteria || scheme.eligibility,
        benefits: Array.isArray(scheme.benefits) ? scheme.benefits.join('\n') : scheme.benefits,
        deadline: scheme.deadline ? new Date(scheme.deadline).toISOString().split('T')[0] : scheme.deadline_date ? new Date(scheme.deadline_date).toISOString().split('T')[0] : ''
      });
      setSelectedScheme(scheme);
    } else {
      setSchemeForm({
        title: '', provider: '', type: '', description: '',
        eligibility: '', benefits: '', budget_allocation: '',
        status: 'active', deadline: ''
      });
      setSelectedScheme(null);
    }
    setIsSchemeModalOpen(true);
  };

  const handleSaveScheme = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    try {
      const payload = {
        ...schemeForm,
        eligibility: schemeForm.eligibility.split('\n').filter(s => s.trim()),
        benefits: schemeForm.benefits.split('\n').filter(s => s.trim()),
      };

      if (selectedScheme) {
        await api.put(`/api/admin/schemes/${selectedScheme._id || selectedScheme.id}`, payload);
        toast.success('Scheme updated successfully!');
      } else {
        await api.post('/api/admin/schemes', payload);
        toast.success('Scheme created successfully!');
      }
      setIsSchemeModalOpen(false);
      fetchSchemes();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save scheme.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteScheme = async () => {
    setIsProcessing(true);
    try {
      await api.delete(`/api/admin/schemes/${selectedScheme._id || selectedScheme.id}`);
      toast.success('Scheme deleted successfully!');
      setIsDeleteModalOpen(false);
      fetchSchemes();
    } catch (error) {
      toast.error('Failed to delete scheme.');
    } finally {
      setIsProcessing(false);
    }
  };


  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Scheme Management</h1>
          <p className="text-gray-500 dark:text-gray-400">Review applications and manage available government schemes.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-1 rounded-2xl w-full max-w-md shadow-sm">
        <button
          onClick={() => setActiveTab('applications')}
          className={`flex-1 flex justify-center items-center gap-2 py-2.5 text-sm font-bold rounded-xl transition-colors ${
            activeTab === 'applications' ? 'bg-primary text-white dark:text-[#003824]' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800'
          }`}
        >
          <ShieldCheck size={18} /> Applications
        </button>
        <button
          onClick={() => setActiveTab('manage_schemes')}
          className={`flex-1 flex justify-center items-center gap-2 py-2.5 text-sm font-bold rounded-xl transition-colors ${
            activeTab === 'manage_schemes' ? 'bg-primary text-white dark:text-[#003824]' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800'
          }`}
        >
          <List size={18} /> Manage Schemes
        </button>
      </div>

      {activeTab === 'applications' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-4 flex gap-4 items-center shadow-sm">
            <select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-gray-50 dark:bg-gray-800 border-none rounded-xl px-4 py-2 text-gray-900 dark:text-white focus:ring-primary"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="under_review">Under Review</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-800">
                    <th className="py-4 px-6 font-semibold text-sm text-gray-500 dark:text-gray-400">Scheme</th>
                    <th className="py-4 px-6 font-semibold text-sm text-gray-500 dark:text-gray-400">Farmer</th>
                    <th className="py-4 px-6 font-semibold text-sm text-gray-500 dark:text-gray-400">Land Title</th>
                    <th className="py-4 px-6 font-semibold text-sm text-gray-500 dark:text-gray-400">Status</th>
                    <th className="py-4 px-6 font-semibold text-sm text-gray-500 dark:text-gray-400 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                  {loadingApps ? (
                    <tr>
                      <td colSpan="5" className="py-12 text-center">
                        <Loader2 className="animate-spin text-primary mx-auto" size={32} />
                      </td>
                    </tr>
                  ) : applications.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-12 text-center text-gray-500 dark:text-gray-400 font-medium">
                        No scheme applications found.
                      </td>
                    </tr>
                  ) : (
                    applications.map((app, index) => (
                      <tr key={app._id || app.id || `app-${index}`} className="hover:bg-gray-50 dark:hover:bg-gray-800/20 transition-colors">
                        <td className="py-4 px-6 text-gray-900 dark:text-white font-medium">{app.scheme?.title || 'Unknown Scheme'}</td>
                        <td className="py-4 px-6 text-gray-600 dark:text-gray-300">{app.farmer?.name || 'Unknown'}</td>
                        <td className="py-4 px-6 text-gray-600 dark:text-gray-300">{app.land?.title || 'N/A'}</td>
                        <td className="py-4 px-6">
                          {app.status === 'approved' && <span className="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 px-3 py-1 rounded-lg font-bold text-xs">Approved</span>}
                          {app.status === 'rejected' && <span className="bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400 px-3 py-1 rounded-lg font-bold text-xs">Rejected</span>}
                          {app.status === 'under_review' && <span className="bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400 px-3 py-1 rounded-lg font-bold text-xs">Under Review</span>}
                          {app.status === 'submitted' && <span className="bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400 px-3 py-1 rounded-lg font-bold text-xs">Submitted</span>}
                          {app.status === 'resubmitted' && <span className="bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400 px-3 py-1 rounded-lg font-bold text-xs">Resubmitted</span>}
                          {app.status === 'need_changes' && <span className="bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400 px-3 py-1 rounded-lg font-bold text-xs">Need Changes</span>}
                        </td>
                        <td className="py-4 px-6 text-right">
                          <button 
                            onClick={() => { setSelectedApp(app); setActionRemarks(app.remarks || ''); setIsAppModalOpen(true); }}
                            className="text-primary hover:text-[#3ecb90] font-bold text-sm flex items-center justify-end gap-1 ml-auto"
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
        </motion.div>
      )}

      {activeTab === 'manage_schemes' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="flex justify-end">
            <button 
               onClick={() => handleOpenSchemeModal()}
               className="bg-primary hover:bg-[#3ecb90] text-white dark:text-[#003824] px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-md transition-transform hover:scale-105"
            >
               <Plus size={20} /> Add New Scheme
            </button>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-800">
                    <th className="py-4 px-6 font-semibold text-sm text-gray-500 dark:text-gray-400">Scheme Title</th>
                    <th className="py-4 px-6 font-semibold text-sm text-gray-500 dark:text-gray-400">Provider</th>
                    <th className="py-4 px-6 font-semibold text-sm text-gray-500 dark:text-gray-400">Status</th>
                    <th className="py-4 px-6 font-semibold text-sm text-gray-500 dark:text-gray-400 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                  {loadingSchemes ? (
                    <tr>
                      <td colSpan="4" className="py-12 text-center">
                        <Loader2 className="animate-spin text-primary mx-auto" size={32} />
                      </td>
                    </tr>
                  ) : schemes.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="py-12 text-center text-gray-500 dark:text-gray-400 font-medium">
                        No schemes available.
                      </td>
                    </tr>
                  ) : (
                    schemes.map((scheme, index) => (
                      <tr key={scheme._id || scheme.id || `scheme-${index}`} className="hover:bg-gray-50 dark:hover:bg-gray-800/20 transition-colors">
                        <td className="py-4 px-6 text-gray-900 dark:text-white font-medium">{scheme.title}</td>
                        <td className="py-4 px-6 text-gray-600 dark:text-gray-300">{scheme.provider}</td>
                        <td className="py-4 px-6">
                          <span className={`px-2.5 py-1 text-xs font-bold rounded-md capitalize 
                            ${scheme.status === 'active' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400' : 
                              'bg-gray-100 text-gray-700 dark:bg-gray-500/20 dark:text-gray-400'}`}>
                            {scheme.status}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-3">
                             <button 
                               onClick={() => handleOpenSchemeModal(scheme)}
                               className="text-blue-500 hover:text-blue-600 transition-colors"
                             >
                               <Edit size={18} />
                             </button>
                             <button 
                               onClick={() => { setSelectedScheme(scheme); setIsDeleteModalOpen(true); }}
                               className="text-red-500 hover:text-red-600 transition-colors"
                             >
                               <Trash2 size={18} />
                             </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}

      {/* Application Review Modal */}
      <AnimatePresence>
        {isAppModalOpen && selectedApp && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
              <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
                <div>
                   <h3 className="text-xl font-bold text-gray-900 dark:text-white">Review Scheme Application</h3>
                   <p className="text-sm text-gray-500 dark:text-gray-400">Ref: {selectedApp.reference_number || selectedApp._id}</p>
                </div>
                <button onClick={() => setIsAppModalOpen(false)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white transition-colors">
                   <XCircle size={24} />
                </button>
              </div>
              
              <div className="p-6 overflow-y-auto space-y-6">
                <div className="grid grid-cols-2 gap-6">
                   <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-bold mb-1">Scheme Details</p>
                      <p className="font-medium text-gray-900 dark:text-white">{selectedApp.scheme?.title}</p>
                   </div>
                   <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-bold mb-1">Farmer Details</p>
                      <p className="font-medium text-gray-900 dark:text-white">{selectedApp.farmer?.name}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">{selectedApp.farmer?.email}</p>
                   </div>
                </div>

                {selectedApp.land && (
                    <div className="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-4 border border-gray-200 dark:border-gray-800">
                       <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-bold mb-2">Linked Land Property</p>
                       <p className="font-bold text-gray-900 dark:text-white">{selectedApp.land.title} ({selectedApp.land.area_acres} Acres)</p>
                       <p className="text-sm text-gray-600 dark:text-gray-300">Crop: {selectedApp.land.current_crop}</p>
                    </div>
                )}

                {selectedApp.documents && selectedApp.documents.length > 0 && (
                    <div className="bg-blue-50 dark:bg-blue-900/10 rounded-2xl p-4 border border-blue-200 dark:border-blue-900/30">
                        <p className="text-xs text-blue-500 dark:text-blue-400 uppercase tracking-wider font-bold mb-2">Submitted Documents</p>
                        <div className="space-y-2">
                            {selectedApp.documents.map((doc, idx) => (
                                <a key={idx} href={`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}${doc}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-blue-700 dark:text-blue-300 hover:underline">
                                    <FileText size={16} />
                                    <span className="truncate max-w-xs">{doc.split('/').pop()}</span>
                                </a>
                            ))}
                        </div>
                    </div>
                )}

                <div>
                   <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Admin Remarks / Rejection Reason</label>
                   <textarea 
                     value={actionRemarks} 
                     onChange={(e) => setActionRemarks(e.target.value)} 
                     rows="3" 
                     placeholder="Enter remarks..."
                     className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary"
                   ></textarea>
                </div>
              </div>

              <div className="p-6 border-t border-gray-200 dark:border-gray-800 flex flex-nowrap overflow-x-auto gap-3 justify-end bg-gray-50 dark:bg-gray-800/50 mt-auto custom-scrollbar pb-4">
                 <button 
                   onClick={() => handleAppAction('under_review')} 
                   disabled={isProcessing}
                   className="whitespace-nowrap px-4 py-2.5 bg-yellow-100 hover:bg-yellow-200 dark:bg-yellow-500/20 dark:hover:bg-yellow-500/30 text-yellow-700 dark:text-yellow-400 rounded-xl font-bold disabled:opacity-50 transition-colors"
                 >
                   Under Review
                 </button>
                 <button 
                   onClick={() => handleAppAction('need_changes')} 
                   disabled={isProcessing || !actionRemarks}
                   className="whitespace-nowrap px-4 py-2.5 bg-orange-100 hover:bg-orange-200 dark:bg-orange-500/20 dark:hover:bg-orange-500/30 text-orange-700 dark:text-orange-400 rounded-xl font-bold disabled:opacity-50 transition-colors"
                 >
                   Request Changes
                 </button>
                 <button 
                   onClick={() => handleAppAction('rejected')} 
                   disabled={isProcessing || !actionRemarks}
                   className="whitespace-nowrap px-4 py-2.5 bg-red-100 hover:bg-red-200 dark:bg-red-500/20 dark:hover:bg-red-500/30 text-red-700 dark:text-red-400 rounded-xl font-bold disabled:opacity-50 transition-colors"
                 >
                   Reject
                 </button>
                 <button 
                   onClick={() => handleAppAction('approved')} 
                   disabled={isProcessing}
                   className="whitespace-nowrap px-6 py-2.5 bg-primary hover:bg-[#3ecb90] text-white dark:text-[#003824] rounded-xl font-bold flex items-center gap-2 shadow-md disabled:opacity-50 transition-all"
                 >
                   <CheckCircle size={18} /> Approve & Enroll
                 </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Scheme Form Modal */}
      <AnimatePresence>
        {isSchemeModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
              <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">{selectedScheme ? 'Edit Scheme' : 'Add New Scheme'}</h3>
                <button onClick={() => setIsSchemeModalOpen(false)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white transition-colors">
                   <XCircle size={24} />
                </button>
              </div>
              
              <div className="p-6 overflow-y-auto custom-scrollbar">
                <form id="schemeForm" onSubmit={handleSaveScheme} className="space-y-5">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                         <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Scheme Title <span className="text-red-500">*</span></label>
                         <input required type="text" value={schemeForm.title} onChange={e => setSchemeForm({...schemeForm, title: e.target.value})} className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white focus:outline-none focus:border-primary" />
                      </div>
                      <div>
                         <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Provider <span className="text-red-500">*</span></label>
                         <input required type="text" value={schemeForm.provider} onChange={e => setSchemeForm({...schemeForm, provider: e.target.value})} className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white focus:outline-none focus:border-primary" />
                      </div>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      <div>
                         <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Type</label>
                         <input required type="text" value={schemeForm.type} onChange={e => setSchemeForm({...schemeForm, type: e.target.value})} placeholder="e.g. Subsidy, Insurance" className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white focus:outline-none focus:border-primary" />
                      </div>
                      <div>
                         <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Budget (₹)</label>
                         <input required type="number" value={schemeForm.budget_allocation} onChange={e => setSchemeForm({...schemeForm, budget_allocation: e.target.value})} className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white focus:outline-none focus:border-primary" />
                      </div>
                      <div>
                         <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Deadline</label>
                         <input type="date" value={schemeForm.deadline} onChange={e => setSchemeForm({...schemeForm, deadline: e.target.value})} className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white focus:outline-none focus:border-primary" />
                      </div>
                   </div>

                   <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Description <span className="text-red-500">*</span></label>
                      <textarea required value={schemeForm.description} onChange={e => setSchemeForm({...schemeForm, description: e.target.value})} rows="3" className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white focus:outline-none focus:border-primary"></textarea>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                         <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Eligibility Criteria <span className="text-xs text-gray-400 font-normal">(One per line)</span></label>
                         <textarea required value={schemeForm.eligibility} onChange={e => setSchemeForm({...schemeForm, eligibility: e.target.value})} rows="4" className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white focus:outline-none focus:border-primary"></textarea>
                      </div>
                      <div>
                         <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Benefits <span className="text-xs text-gray-400 font-normal">(One per line)</span></label>
                         <textarea required value={schemeForm.benefits} onChange={e => setSchemeForm({...schemeForm, benefits: e.target.value})} rows="4" className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white focus:outline-none focus:border-primary"></textarea>
                      </div>
                   </div>
                   
                   <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Status</label>
                      <select value={schemeForm.status} onChange={e => setSchemeForm({...schemeForm, status: e.target.value})} className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white focus:outline-none focus:border-primary">
                         <option value="active">Active</option>
                         <option value="inactive">Inactive</option>
                      </select>
                   </div>
                </form>
              </div>

              <div className="p-6 border-t border-gray-200 dark:border-gray-800 flex gap-3 justify-end bg-gray-50 dark:bg-gray-800/50 mt-auto">
                 <button type="button" onClick={() => setIsSchemeModalOpen(false)} className="px-5 py-2.5 rounded-xl font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10 transition-colors">
                    Cancel
                 </button>
                 <button type="submit" form="schemeForm" disabled={isProcessing} className="bg-primary hover:bg-[#3ecb90] text-white dark:text-[#003824] px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-md disabled:opacity-50 transition-all">
                    {isProcessing ? <Loader2 className="animate-spin" size={20} /> : (selectedScheme ? 'Update Scheme' : 'Create Scheme')}
                 </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {isDeleteModalOpen && selectedScheme && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
             <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white dark:bg-gray-900 rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-gray-200 dark:border-gray-800 text-center">
                <div className="w-16 h-16 bg-red-100 dark:bg-red-500/20 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                   <Trash2 size={32} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Delete Scheme?</h3>
                <p className="text-gray-500 dark:text-gray-400 mb-6">Are you sure you want to permanently delete "{selectedScheme.title}"? This action cannot be undone.</p>
                <div className="flex gap-3 w-full">
                   <button onClick={() => setIsDeleteModalOpen(false)} className="flex-1 py-3 rounded-xl font-bold bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors">Cancel</button>
                   <button onClick={handleDeleteScheme} disabled={isProcessing} className="flex-1 py-3 rounded-xl font-bold bg-red-500 hover:bg-red-600 text-white shadow-md disabled:opacity-50 transition-colors flex justify-center items-center">
                     {isProcessing ? <Loader2 className="animate-spin" size={20}/> : 'Delete'}
                   </button>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default SchemeApprovalPage;
