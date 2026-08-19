import React, { useState, useEffect } from 'react';
import { Loader2, CheckCircle, Clock, CreditCard, Gift, ShieldAlert, Award, FileText, IndianRupee, AlertTriangle, Package } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import { toast } from 'react-toastify';

const MyBenefitsPage = () => {
  const [benefits, setBenefits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBenefits();
  }, []);

  const fetchBenefits = async () => {
    try {
      const response = await api.get('/api/farmer/benefits');
      if (response.data.success) {
        setBenefits(response.data.data);
      }
    } catch (error) {
      toast.error('Failed to load benefits.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'completed': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400';
      case 'disbursed': return 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400';
      case 'processing': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400';
      case 'failed':
      case 'on_hold': return 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'completed': return <CheckCircle className="text-emerald-500" size={24} />;
      case 'disbursed': return <CreditCard className="text-blue-500" size={24} />;
      case 'processing': return <Clock className="text-yellow-500" size={24} />;
      case 'failed':
      case 'on_hold': return <AlertTriangle className="text-red-500" size={24} />;
      default: return <Gift className="text-gray-500" size={24} />;
    }
  };

  const calculateFinancials = (ben) => {
    let received = 0;
    if (ben.installments) {
       ben.installments.forEach(inst => {
         if (inst.status === 'disbursed') {
           received += inst.amount;
         }
       });
    }
    return {
      total: ben.total_benefit_amount || 0,
      received: received,
      pending: (ben.total_benefit_amount || 0) - received
    };
  };

  const ProgressTracker = ({ ben, isFinancial }) => {
    const isEquipment = ben.scheme?.type === 'equipment';
    const processingLabel = isFinancial ? 'Processing Payment' : (isEquipment ? 'Processing Equipment' : 'Processing Service');
    const completedLabel = isFinancial ? 'Payment Completed' : (isEquipment ? 'Equipment Allotted' : 'Service Completed');

    const steps = [
      { label: 'Application Approved', completed: true },
      { label: 'Eligibility Verified', completed: ben.eligibility_verified },
      { label: processingLabel, completed: ben.eligibility_verified && (ben.benefit_status !== 'pending' && ben.benefit_status !== 'on_hold' && ben.benefit_status !== 'failed') },
      { label: completedLabel, completed: ben.benefit_status === 'completed' }
    ];

    return (
      <div className="py-6 border-b border-gray-100 dark:border-gray-800">
        <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-4">Tracking Progress</h4>
        <div className="flex flex-col md:flex-row justify-between gap-4 relative">
          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-200 dark:bg-gray-800 -translate-y-1/2 hidden md:block z-0"></div>
          {steps.map((step, idx) => (
            <div key={idx} className="flex md:flex-col items-center gap-3 relative z-10 bg-white dark:bg-gray-900 md:px-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0 border-2 transition-colors ${
                step.completed 
                  ? 'bg-emerald-500 border-emerald-500 text-white' 
                  : 'bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-gray-400 dark:text-gray-600'
              }`}>
                {step.completed ? <CheckCircle size={16} /> : idx + 1}
              </div>
              <span className={`text-xs font-bold md:text-center max-w-[100px] ${
                step.completed ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-500'
              }`}>
                {step.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Benefits & Disbursements</h1>
        <p className="text-gray-500 dark:text-gray-400">Track your approved schemes, installment timelines, and transaction history.</p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="animate-spin text-emerald-500" size={48} />
        </div>
      ) : benefits.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-12 text-center shadow-sm">
          <Award size={64} className="mx-auto text-gray-300 dark:text-gray-700 mb-4" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No Benefits Available Yet</h2>
          <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
            When your scheme applications are approved and verified by an administrator, they will appear here along with your financial timeline.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {benefits.map((benefit, index) => {
            const financials = calculateFinancials(benefit);
            const isFin = benefit.is_financial || benefit.scheme?.type === 'financial';
            
            return (
              <motion.div 
                key={benefit._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl overflow-hidden shadow-sm relative"
              >
                {/* Header Section */}
                <div className="p-6 md:p-8 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-800">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-white dark:bg-gray-800 flex items-center justify-center border border-gray-200 dark:border-gray-700 shadow-sm">
                        {getStatusIcon(benefit.benefit_status || 'pending')}
                      </div>
                      <div>
                        <div className="flex items-center gap-3">
                          <h3 className="text-xl font-bold text-gray-900 dark:text-white">{benefit.scheme?.title}</h3>
                          <span className={`px-3 py-1 text-xs font-bold rounded-lg capitalize ${getStatusColor(benefit.benefit_status || 'pending')}`}>
                            {benefit.benefit_status?.replace('_', ' ') || 'Pending'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Beneficiary ID: <span className="font-mono font-bold text-gray-700 dark:text-gray-300">{benefit.beneficiary_id}</span></p>
                      </div>
                    </div>
                    {isFin ? (
                      <div className="bg-white dark:bg-gray-900 px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-center">
                        <span className="text-xs text-gray-500 dark:text-gray-400 block font-medium">Total Sanctioned Amount</span>
                        <span className="text-lg font-black text-gray-900 dark:text-white">₹{financials.total}</span>
                      </div>
                    ) : (
                      <div className="bg-white dark:bg-gray-900 px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-center">
                        <span className="text-xs text-gray-500 dark:text-gray-400 block font-medium">Benefit Type</span>
                        <span className="text-sm font-black text-blue-600 dark:text-blue-400 uppercase tracking-wide">
                          {benefit.scheme?.type === 'equipment' ? 'Equipment' : 'Service'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-6 md:p-8 space-y-6">
                  {/* Status Banner for Holds/Fails */}
                  {(benefit.benefit_status === 'failed' || benefit.benefit_status === 'on_hold') && (
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50 rounded-2xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-red-800 dark:text-red-300">
                      <div className="flex gap-3">
                        <AlertTriangle className="shrink-0" />
                        <div>
                          <h4 className="font-bold">Attention Required</h4>
                          <p className="text-sm mt-1">{benefit.remarks || 'There is an issue verifying your eligibility or processing your payment. Please contact support.'}</p>
                        </div>
                      </div>
                      {benefit.benefit_status === 'failed' && !benefit.restore_requested && (
                        <button 
                          onClick={async () => {
                            try {
                              await api.post(`/api/farmer/benefits/${benefit._id || benefit.id}/request-restore`);
                              toast.success('Restoration request sent.');
                              fetchBenefits();
                            } catch (e) {
                              toast.error('Failed to request restore.');
                            }
                          }}
                          className="shrink-0 bg-red-100 hover:bg-red-200 dark:bg-red-800 dark:hover:bg-red-700 text-red-700 dark:text-red-100 px-4 py-2 rounded-xl font-bold text-sm transition-colors"
                        >
                          Request Restoration
                        </button>
                      )}
                      {benefit.restore_requested && (
                        <span className="shrink-0 px-4 py-2 rounded-xl font-bold text-sm bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-400">
                          Review Pending
                        </span>
                      )}
                    </div>
                  )}

                  {/* Financial or Service Dashboard */}
                  {isFin ? (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/30 p-4 rounded-2xl">
                        <div className="flex items-center gap-2 mb-2 text-emerald-700 dark:text-emerald-400">
                          <IndianRupee size={18} />
                          <span className="font-bold text-sm">Amount Received</span>
                        </div>
                        <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">₹{financials.received}</p>
                      </div>
                      <div className="bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-900/30 p-4 rounded-2xl">
                        <div className="flex items-center gap-2 mb-2 text-orange-700 dark:text-orange-400">
                          <Clock size={18} />
                          <span className="font-bold text-sm">Pending Amount</span>
                        </div>
                        <p className="text-2xl font-black text-orange-600 dark:text-orange-400">₹{financials.pending}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 p-4 rounded-2xl">
                        <div className="flex items-center gap-2 mb-2 text-blue-700 dark:text-blue-400">
                          <Package size={18} />
                          <span className="font-bold text-sm">Provided Benefit</span>
                        </div>
                        <p className="text-lg font-black text-blue-600 dark:text-blue-400 truncate">
                          {benefit.scheme?.title?.includes('Soil') ? 'Soil Testing & Advisory' : benefit.scheme?.title?.includes('Drone') ? 'Drone Mapping Service' : 'Agricultural Support'}
                        </p>
                      </div>
                      <div className="bg-purple-50 dark:bg-purple-900/10 border border-purple-100 dark:border-purple-900/30 p-4 rounded-2xl">
                        <div className="flex items-center gap-2 mb-2 text-purple-700 dark:text-purple-400">
                          <CheckCircle size={18} />
                          <span className="font-bold text-sm">Current Delivery Phase</span>
                        </div>
                        <p className="text-lg font-black text-purple-600 dark:text-purple-400 capitalize">
                          {benefit.benefit_status === 'active' ? 'In Progress' : benefit.benefit_status === 'completed' ? 'Delivered' : benefit.benefit_status?.replace('_', ' ') || 'Pending'}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Progress Tracker */}
                  <ProgressTracker ben={benefit} isFinancial={isFin} />

                  {/* Installment / Workflow Timeline */}
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-4">
                      {isFin ? 'Installment & Transaction History' : 'Workflow Stage History'}
                    </h4>
                    <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                          <tr>
                            <th className="p-4 font-medium">Stage</th>
                            {isFin && <th className="p-4 font-medium">Amount</th>}
                            <th className="p-4 font-medium">Status</th>
                            <th className="p-4 font-medium">Details</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                          {benefit.installments && benefit.installments.map((inst, i) => (
                            <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                              <td className="p-4 text-gray-900 dark:text-white font-medium">
                                {inst.title || (isFin ? `Installment ${inst.installmentNo}` : `Phase ${inst.installmentNo}`)}
                              </td>
                              {isFin && (
                                <td className="p-4 font-bold text-gray-900 dark:text-white">
                                  ₹{inst.amount}
                                </td>
                              )}
                              <td className="p-4">
                                <span className={`px-2.5 py-1 text-xs font-bold rounded-md uppercase 
                                  ${inst.status === 'disbursed' || inst.status === 'completed' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400'}`}>
                                  {inst.status}
                                </span>
                              </td>
                              <td className="p-4">
                                {inst.status === 'disbursed' || inst.status === 'completed' ? (
                                  <div>
                                    <div className="flex items-center gap-1 text-gray-700 dark:text-gray-300 font-mono font-medium">
                                      <FileText size={14} className="text-gray-400" />
                                      {inst.transactionId || 'Completed'}
                                    </div>
                                    <div className="text-xs text-gray-500 mt-1">
                                      Processed on: {new Date(inst.releaseDate).toLocaleDateString()}
                                    </div>
                                    {inst.remarks && (
                                      <div className="text-xs text-gray-500 mt-0.5 italic">
                                        "{inst.remarks}"
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <span className="text-gray-400 dark:text-gray-500 italic">Pending release</span>
                                )}
                              </td>
                            </tr>
                          ))}
                          {(!benefit.installments || benefit.installments.length === 0) && (
                            <tr>
                              <td colSpan="4" className="p-6 text-center text-gray-500 dark:text-gray-400">
                                {isFin ? 'Installment schedules are currently being generated.' : 'Service workflow is currently being scheduled.'}
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyBenefitsPage;
