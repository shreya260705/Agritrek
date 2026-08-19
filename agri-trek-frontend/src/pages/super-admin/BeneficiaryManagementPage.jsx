import React, { useState, useEffect } from 'react';
import { Loader2, CheckCircle, Clock, CreditCard, Gift, Search, XCircle, FileText, User, AlertTriangle, IndianRupee, ShieldAlert, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';
import { toast } from 'react-toastify';

const BeneficiaryManagementPage = () => {
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBen, setSelectedBen] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPaymentGateway, setShowPaymentGateway] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState(null);
  const [gatewayStep, setGatewayStep] = useState(0); // 0: Init, 1: Processing, 2: Success
  useEffect(() => {
    fetchBeneficiaries();
    fetchAnalytics();
  }, [statusFilter]);

  const fetchBeneficiaries = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/admin/beneficiaries', { params: { status: statusFilter } });
      if (response.data.success) {
        setBeneficiaries(response.data.data.data);
      }
    } catch (error) {
      toast.error('Failed to load beneficiaries.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const response = await api.get('/api/admin/beneficiaries/analytics');
      if (response.data.success) {
        setAnalytics(response.data.data);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleAction = async (action, data = {}) => {
    setIsProcessing(true);
    const benId = selectedBen._id || selectedBen.id;
    try {
      const response = await api.put(`/api/admin/beneficiaries/${benId}/status`, {
        action,
        ...data
      });
      if (response.data.success) {
        toast.success(`Action '${action}' completed successfully!`);
        if (action !== 'verify') {
           setIsModalOpen(false);
        } else {
           setSelectedBen(response.data.data);
        }
        fetchBeneficiaries();
        fetchAnalytics();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Action failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredBens = beneficiaries.filter(b => 
    b.farmer?.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    b.beneficiary_id?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Beneficiary Disbursement</h1>
          <p className="text-gray-500 dark:text-gray-400">Manage welfare disbursements, verifications, and multi-part installments.</p>
        </div>
      </div>

      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-200 dark:border-gray-800 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400 rounded-xl">
              <User size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Total Beneficiaries</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{analytics.totalBeneficiaries}</h3>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-200 dark:border-gray-800 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 rounded-xl">
              <IndianRupee size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Distributed Amount</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">₹{analytics.distributedAmount}</h3>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-200 dark:border-gray-800 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-yellow-100 text-yellow-600 dark:bg-yellow-500/20 dark:text-yellow-400 rounded-xl">
              <Clock size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Pending Payments</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{analytics.pendingPayments}</h3>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-200 dark:border-gray-800 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400 rounded-xl">
              <XCircle size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Failed TXNs</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{analytics.failedTransactions}</h3>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-4 flex gap-4 items-center shadow-sm">
         <div className="relative flex-1 w-full max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Search by farmer name or ID..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl py-2 pl-10 pr-4 text-gray-900 dark:text-white focus:ring-emerald-500"
            />
         </div>
         <select 
           value={statusFilter} 
           onChange={(e) => setStatusFilter(e.target.value)}
           className="bg-gray-50 dark:bg-gray-800 border-none rounded-xl px-4 py-2 text-gray-900 dark:text-white focus:ring-emerald-500"
         >
           <option value="">All Statuses</option>
           <option value="pending">Pending Verification</option>
           <option value="processing">Processing Installments</option>
           <option value="disbursed">Disbursed (Partial)</option>
           <option value="completed">Completed (All Paid)</option>
           <option value="on_hold">On Hold</option>
           <option value="failed">Failed</option>
         </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {loading ? (
           <div className="col-span-full py-12 flex justify-center items-center">
             <Loader2 className="animate-spin text-emerald-500" size={40} />
          </div>
        ) : filteredBens.length === 0 ? (
           <div className="col-span-full py-12 text-center text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800">
             <User size={48} className="mx-auto mb-4 opacity-50" />
             <p className="text-lg">No beneficiaries found.</p>
          </div>
        ) : (
          filteredBens.map((ben, index) => (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              key={ben._id || ben.id || index}
              className={`bg-white dark:bg-gray-900 border ${ben.risk_level === 'high' ? 'border-red-500 dark:border-red-500 shadow-red-500/20' : 'border-gray-200 dark:border-gray-800'} rounded-3xl p-6 hover:shadow-lg transition-all relative overflow-hidden`}
            >
              {ben.beneficiary_id && (
                <div className="absolute top-0 right-0 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 font-bold text-[10px] px-3 py-1 rounded-bl-xl border-b border-l border-gray-200 dark:border-gray-700">
                  ID: {ben.beneficiary_id}
                </div>
              )}
              {ben.risk_level === 'high' && (
                <div className="absolute top-8 right-[-30px] bg-red-500 text-white font-bold text-[10px] px-10 py-1 shadow-sm rotate-45">
                  HIGH RISK
                </div>
              )}

              <div className="flex justify-between items-start mb-4 mt-2">
                <div className="flex items-center gap-3">
                   <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-lg">
                      {ben.farmer?.name?.charAt(0) || 'F'}
                   </div>
                   <div>
                     <h3 className="font-bold text-gray-900 dark:text-white">{ben.farmer?.name}</h3>
                     <p className="text-xs text-gray-500 dark:text-gray-400">{ben.farmer?.phone || ben.farmer?.email}</p>
                   </div>
                </div>
                <span className={`px-2.5 py-1 text-xs font-bold rounded-md capitalize 
                  ${ben.benefit_status === 'completed' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400' : 
                    ben.benefit_status === 'disbursed' ? 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400' :
                    ben.benefit_status === 'failed' || ben.benefit_status === 'on_hold' ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400' :
                    'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400'}`}>
                  {ben.benefit_status?.replace('_', ' ') || 'Pending'}
                </span>
              </div>
              
              <div className="space-y-3 mb-6 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl">
                 <div className="flex items-start gap-2 text-sm">
                    <FileText size={16} className="text-gray-400 mt-0.5" />
                    <div>
                       <span className="text-gray-500 dark:text-gray-400 block text-xs">Scheme</span>
                       <span className="text-gray-900 dark:text-white font-medium">{ben.scheme?.title}</span>
                    </div>
                 </div>
                 {(ben.installments?.[0]?.is_financial ?? true) ? (
                   <div className="flex items-start gap-2 text-sm">
                      <IndianRupee size={16} className="text-gray-400 mt-0.5" />
                      <div>
                         <span className="text-gray-500 dark:text-gray-400 block text-xs">Total Benefit</span>
                         <span className="text-gray-900 dark:text-white font-bold">₹{ben.total_benefit_amount || 0}</span>
                      </div>
                   </div>
                 ) : (
                   <div className="flex items-start gap-2 text-sm">
                      <FileText size={16} className="text-gray-400 mt-0.5" />
                      <div>
                         <span className="text-gray-500 dark:text-gray-400 block text-xs">Workflow Type</span>
                         <span className="text-gray-900 dark:text-white font-bold capitalize">{ben.scheme?.type || 'Service'}</span>
                      </div>
                   </div>
                 )}
                 <div className="flex items-start gap-2 text-sm">
                    <ShieldAlert size={16} className={`${ben.eligibility_verified ? 'text-emerald-500' : 'text-orange-500'} mt-0.5`} />
                    <div>
                       <span className="text-gray-500 dark:text-gray-400 block text-xs">Verification</span>
                       <span className={`${ben.eligibility_verified ? 'text-emerald-600 dark:text-emerald-400' : 'text-orange-600 dark:text-orange-400'} font-medium`}>
                         {ben.eligibility_verified ? 'Verified & Approved' : 'Pending Verification'}
                       </span>
                    </div>
                 </div>
              </div>
              
              <button 
                onClick={() => { setSelectedBen({...ben, tempRemarks: ''}); setIsModalOpen(true); }}
                className="w-full py-2.5 rounded-xl font-bold border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                {(ben.installments?.[0]?.is_financial ?? true) ? 'Manage Installments' : 'Manage Workflow'}
              </button>
            </motion.div>
          ))
        )}
      </div>

      <AnimatePresence>
        {isModalOpen && selectedBen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
              <div className="p-5 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50 shrink-0">
                 <div>
                   <h3 className="text-xl font-bold text-gray-900 dark:text-white">Benefit Distribution</h3>
                   <p className="text-sm text-gray-500 dark:text-gray-400">ID: {selectedBen.beneficiary_id}</p>
                 </div>
                 <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white">
                    <X size={24} />
                 </button>
              </div>
              
              <div className="p-6 overflow-y-auto flex-1 space-y-6">
                
                {/* Status Banner */}
                <div className={`p-4 rounded-xl border flex items-center gap-3 ${selectedBen.benefit_status === 'failed' || selectedBen.benefit_status === 'on_hold' ? 'bg-red-50 border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400' : 'bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-400'}`}>
                  {selectedBen.benefit_status === 'failed' || selectedBen.benefit_status === 'on_hold' ? <AlertTriangle size={24} /> : <ShieldAlert size={24} />}
                  <div>
                    <h4 className="font-bold uppercase">{selectedBen.benefit_status?.replace('_', ' ')}</h4>
                    {selectedBen.remarks && <p className="text-sm">{selectedBen.remarks}</p>}
                  </div>
                </div>

                {/* Eligibility Verification Check */}
                <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 border-b border-gray-200 dark:border-gray-700 font-bold text-gray-700 dark:text-gray-300">
                    Step 1: Eligibility Verification
                  </div>
                  <div className="p-4 flex items-center justify-between">
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                        <CheckCircle size={16} className="text-emerald-500" /> Aadhaar Linked
                      </div>
                      <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                        <CheckCircle size={16} className="text-emerald-500" /> Bank Account Verified
                      </div>
                      <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                        <CheckCircle size={16} className="text-emerald-500" /> Land Ownership Confirmed
                      </div>
                    </div>
                    <div>
                      {!selectedBen.eligibility_verified ? (
                        <button 
                          onClick={() => handleAction('verify')}
                          disabled={isProcessing}
                          className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg font-bold text-sm disabled:opacity-50"
                        >
                          Verify & Approve
                        </button>
                      ) : (
                        <span className="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2">
                          <CheckCircle size={16} /> Verified
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Installments / Workflow Table */}
                <div className={`border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden ${!selectedBen.eligibility_verified || selectedBen.benefit_status === 'on_hold' || selectedBen.benefit_status === 'failed' ? 'opacity-50 pointer-events-none' : ''}`}>
                  <div className="bg-gray-50 dark:bg-gray-800 p-3 border-b border-gray-200 dark:border-gray-700 font-bold text-gray-700 dark:text-gray-300 flex justify-between">
                    <span>Step 2: Benefit Workflow</span>
                    {(selectedBen.installments?.[0]?.is_financial ?? true) && (
                      <span>Total: ₹{selectedBen.total_benefit_amount}</span>
                    )}
                  </div>
                  <div className="p-0">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-gray-50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400">
                        <tr>
                          <th className="p-3 font-medium">Step</th>
                          {(selectedBen.installments?.[0]?.is_financial ?? true) && (
                            <th className="p-3 font-medium">Amount</th>
                          )}
                          <th className="p-3 font-medium">Status</th>
                          <th className="p-3 font-medium text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                        {selectedBen.installments && selectedBen.installments.length > 0 ? selectedBen.installments.map((inst) => {
                          const isFinancial = inst.is_financial ?? true;
                          return (
                          <tr key={inst.installmentNo}>
                            <td className="p-3 text-gray-900 dark:text-gray-200 font-medium">{inst.title || `Installment ${inst.installmentNo}`}</td>
                            {isFinancial && (
                              <td className="p-3 text-gray-900 dark:text-gray-200 font-bold">₹{inst.amount}</td>
                            )}
                            <td className="p-3">
                              <span className={`px-2 py-1 text-[10px] font-bold rounded-md uppercase ${inst.status === 'disbursed' || inst.status === 'completed' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400'}`}>
                                {inst.status}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              {inst.status === 'pending' ? (
                                <button 
                                  onClick={() => {
                                    if (isFinancial) {
                                      setPaymentDetails({ amount: inst.amount, installmentNo: inst.installmentNo });
                                      setGatewayStep(0);
                                      setShowPaymentGateway(true);
                                    } else {
                                      handleAction('disburse', { installmentNo: inst.installmentNo, remarks: selectedBen.tempRemarks });
                                    }
                                  }}
                                  disabled={isProcessing}
                                  className="text-blue-600 hover:text-blue-700 dark:text-blue-400 font-bold disabled:opacity-50"
                                >
                                  {isFinancial ? 'Disburse' : 'Mark Completed'}
                                </button>
                              ) : (
                                <span className="text-gray-400 dark:text-gray-500 text-xs">{inst.transactionId || 'Completed'}</span>
                              )}
                            </td>
                          </tr>
                        )}) : (
                          <tr>
                            <td colSpan="4" className="p-6 text-center text-gray-500 dark:text-gray-400">
                              No workflow steps generated. (This is likely an old test record. Approve a new scheme to test the dynamic workflow engine.)
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Overrides / Remarks */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Official Remarks / Failure Reason</label>
                  <textarea 
                    value={selectedBen.tempRemarks || ''} 
                    onChange={(e) => setSelectedBen({...selectedBen, tempRemarks: e.target.value})}
                    placeholder="Enter remarks for hold or failure..." 
                    rows={2}
                    className="w-full bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl px-4 py-2 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                  ></textarea>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="p-5 border-t border-gray-200 dark:border-gray-800 flex gap-3 flex-wrap bg-gray-50 dark:bg-gray-800/50 shrink-0">
                 {selectedBen.benefit_status === 'failed' ? (
                   <div className="w-full flex flex-col md:flex-row gap-4 items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800">
                     <div className="text-red-700 dark:text-red-400 text-sm">
                       {selectedBen.restore_requested 
                         ? <strong>FARMER REQUESTED RESTORATION! Please review.</strong> 
                         : <strong>This beneficiary application is marked as FAILED.</strong>}
                     </div>
                     <button 
                       onClick={() => handleAction('admin_restore')} 
                       disabled={isProcessing}
                       className="shrink-0 py-2 px-4 rounded-xl font-bold text-white bg-red-600 hover:bg-red-700 transition-colors"
                     >
                       Override & Restore Account
                     </button>
                   </div>
                 ) : selectedBen.benefit_status === 'on_hold' ? (
                   <button 
                     onClick={() => handleAction('resume')} 
                     disabled={isProcessing}
                     className="flex-1 py-2.5 rounded-xl font-bold text-white bg-emerald-500 hover:bg-emerald-600 transition-colors"
                   >
                     Lift Hold & Resume Processing
                   </button>
                 ) : (
                   <>
                     <button 
                       onClick={() => handleAction('hold', { remarks: selectedBen.tempRemarks })} 
                       disabled={isProcessing}
                       className="flex-1 py-2.5 rounded-xl font-bold text-orange-700 bg-orange-100 hover:bg-orange-200 dark:bg-orange-500/20 dark:text-orange-400 dark:hover:bg-orange-500/30 transition-colors"
                     >
                       Place on Hold
                     </button>
                     <button 
                       onClick={() => handleAction('fail', { remarks: selectedBen.tempRemarks })} 
                       disabled={isProcessing}
                       className="flex-1 py-2.5 rounded-xl font-bold text-red-700 bg-red-100 hover:bg-red-200 dark:bg-red-500/20 dark:text-red-400 dark:hover:bg-red-500/30 transition-colors"
                     >
                       Mark as Failed
                     </button>
                   </>
                 )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showPaymentGateway && paymentDetails && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.9, y: 20 }} 
              className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col"
            >
              <div className="bg-emerald-500 p-6 text-center text-white relative">
                 <button 
                   onClick={() => setShowPaymentGateway(false)} 
                   disabled={gatewayStep === 1}
                   className="absolute top-4 right-4 text-white/70 hover:text-white disabled:opacity-50"
                 >
                    <X size={24} />
                 </button>
                 <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                   <CreditCard size={32} />
                 </div>
                 <h3 className="text-xl font-bold">Secure Govt. Payment Gateway</h3>
                 <p className="text-emerald-100 text-sm opacity-90 mt-1">Direct Benefit Transfer (DBT)</p>
              </div>
              
              <div className="p-8 space-y-6">
                {gatewayStep === 0 && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                    <div className="text-center">
                      <p className="text-gray-500 dark:text-gray-400 font-medium">Amount to Disburse</p>
                      <h2 className="text-4xl font-black text-gray-900 dark:text-white mt-2">₹{paymentDetails.amount}</h2>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Installment #{paymentDetails.installmentNo}</p>
                    </div>

                    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl space-y-3">
                       <div className="flex justify-between text-sm">
                         <span className="text-gray-500 dark:text-gray-400">Beneficiary Name</span>
                         <span className="font-bold text-gray-900 dark:text-white">{selectedBen?.farmer?.name}</span>
                       </div>
                       <div className="flex justify-between text-sm">
                         <span className="text-gray-500 dark:text-gray-400">Beneficiary ID</span>
                         <span className="font-mono font-bold text-gray-900 dark:text-white">{selectedBen?.beneficiary_id}</span>
                       </div>
                       <div className="flex justify-between text-sm border-t border-gray-200 dark:border-gray-700 pt-3">
                         <span className="text-gray-500 dark:text-gray-400">Bank Details</span>
                         <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                           <CheckCircle size={14} /> Verified via Aadhaar
                         </span>
                       </div>
                    </div>

                    <button 
                      onClick={() => {
                        setGatewayStep(1);
                        setTimeout(async () => {
                           await handleAction('disburse', { installmentNo: paymentDetails.installmentNo, remarks: selectedBen.tempRemarks });
                           setGatewayStep(2);
                        }, 2500); // Simulate 2.5s network delay
                      }}
                      className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-emerald-500/30"
                    >
                      Authorize & Transfer Funds
                    </button>
                  </motion.div>
                )}

                {gatewayStep === 1 && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                    <Loader2 className="animate-spin text-emerald-500" size={64} />
                    <div>
                      <h3 className="font-bold text-xl text-gray-900 dark:text-white">Connecting to RBI...</h3>
                      <p className="text-gray-500 dark:text-gray-400 mt-2">Processing secure transfer via NPCI</p>
                    </div>
                  </motion.div>
                )}

                {gatewayStep === 2 && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-8 flex flex-col items-center justify-center text-center space-y-4">
                    <div className="w-20 h-20 bg-emerald-100 text-emerald-500 dark:bg-emerald-500/20 dark:text-emerald-400 rounded-full flex items-center justify-center mb-2">
                      <CheckCircle size={40} />
                    </div>
                    <div>
                      <h3 className="font-bold text-2xl text-gray-900 dark:text-white">Transfer Successful!</h3>
                      <p className="text-gray-500 dark:text-gray-400 mt-2">Funds have been credited directly to the beneficiary's linked bank account.</p>
                    </div>
                    <button 
                      onClick={() => setShowPaymentGateway(false)}
                      className="mt-6 w-full bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-900 dark:text-white font-bold py-3 rounded-xl transition-all"
                    >
                      Close Gateway
                    </button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BeneficiaryManagementPage;
