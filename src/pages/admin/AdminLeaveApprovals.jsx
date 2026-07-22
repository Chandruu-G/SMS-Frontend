import { useState, useEffect } from 'react';
import { getAllLeaveRequests, updateLeaveStatus } from '../../api/leaveRequests';
import { CheckCircle, XCircle, Clock, Calendar, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export const AdminLeaveApprovals = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const data = await getAllLeaveRequests();
      setRequests(data);
    } catch (error) {
      toast.error('Failed to load leave requests');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await updateLeaveStatus(id, status);
      toast.success(`Request ${status.toLowerCase()}`);
      fetchRequests();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const getLeaveDuration = (startDate, endDate) => {
    if (!startDate) return 1;
    if (!endDate) return 1;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return isNaN(diffDays) || diffDays <= 0 ? 1 : diffDays;
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header Bar */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Leave Approvals & Impact Overview</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Review and authorize student leave applications. Each approved leave day deducts 2% attendance.</p>
      </div>

      {/* Main Table Card */}
      <div className="card p-0 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-100/60 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 uppercase text-[11px] font-bold tracking-wider border-b border-slate-200 dark:border-slate-800">
                <th className="p-4 sm:px-6">Student</th>
                <th className="p-4 sm:px-6">Leave Duration (Days)</th>
                <th className="p-4 sm:px-6">Reason</th>
                <th className="p-4 sm:px-6">Submitted Date</th>
                <th className="p-4 sm:px-6">Status</th>
                <th className="p-4 sm:px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {requests.map((request) => {
                const days = getLeaveDuration(request.startDate, request.endDate);
                return (
                <tr key={request.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                  
                  {/* Student Info */}
                  <td className="p-4 sm:px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 text-white font-bold flex items-center justify-center text-xs shadow-sm">
                        {request.studentName?.charAt(0).toUpperCase() || 'S'}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 dark:text-slate-100">{request.studentName}</div>
                        <div className="text-xs font-mono text-indigo-600 dark:text-indigo-400">{request.studentRegNo}</div>
                      </div>
                    </div>
                  </td>

                  {/* Dates & Duration */}
                  <td className="p-4 sm:px-6">
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                      <span>{new Date(request.startDate).toLocaleDateString()} - {new Date(request.endDate).toLocaleDateString()}</span>
                    </div>
                    <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 block mt-0.5">
                      {days} {days === 1 ? 'Day' : 'Days'} (-{days * 2}% attendance impact)
                    </span>
                  </td>

                  {/* Reason */}
                  <td className="p-4 sm:px-6">
                    <p className="text-xs text-slate-600 dark:text-slate-300 max-w-xs truncate" title={request.reason}>
                      {request.reason}
                    </p>
                  </td>

                  {/* Submitted */}
                  <td className="p-4 sm:px-6 text-xs text-slate-400 dark:text-slate-500">
                    {new Date(request.createdAt).toLocaleDateString()}
                  </td>

                  {/* Status Badge */}
                  <td className="p-4 sm:px-6">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${
                      request.status === 'APPROVED' 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800/60' : 
                      request.status === 'REJECTED' 
                        ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-400 dark:border-rose-800/60' : 
                        'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800/60'
                    }`}>
                      {request.status === 'APPROVED' && <CheckCircle className="w-3.5 h-3.5 mr-1" />}
                      {request.status === 'REJECTED' && <XCircle className="w-3.5 h-3.5 mr-1" />}
                      {request.status === 'PENDING' && <Clock className="w-3.5 h-3.5 mr-1" />}
                      {request.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="p-4 sm:px-6 text-right">
                    {request.status === 'PENDING' ? (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleStatusUpdate(request.id, 'APPROVED')}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-all shadow-sm flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(request.id, 'REJECTED')}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 rounded-xl transition-all shadow-sm flex items-center gap-1"
                        >
                          <X className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">Processed</span>
                    )}
                  </td>
                </tr>
                );
              })}
              
              {requests.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-12 text-center text-slate-400 dark:text-slate-500 font-medium">
                    No leave requests found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
