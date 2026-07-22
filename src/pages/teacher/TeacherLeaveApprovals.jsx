import { useState, useEffect } from 'react';
import { getDepartmentLeaveRequests, updateDepartmentLeaveStatus } from '../../api/teacher';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { Calendar, CheckCircle, XCircle, Clock, ShieldCheck, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';

export const TeacherLeaveApprovals = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      const data = await getDepartmentLeaveRequests();
      setLeaves(data || []);
    } catch (error) {
      toast.error('Failed to load department leave requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateDepartmentLeaveStatus(id, newStatus);
      toast.success(`Leave request ${newStatus.toLowerCase()} successfully`);
      fetchLeaves();
    } catch (error) {
      toast.error('Failed to update leave status');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'APPROVED':
        return <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800"><CheckCircle className="w-3.5 h-3.5" /> Approved</span>;
      case 'REJECTED':
        return <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200 dark:border-rose-800"><XCircle className="w-3.5 h-3.5" /> Rejected</span>;
      default:
        return <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-800"><Clock className="w-3.5 h-3.5" /> Pending Review</span>;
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

  const pendingLeavesCount = leaves.filter(l => l.status === 'PENDING').length;
  const approvedLeavesCount = leaves.filter(l => l.status === 'APPROVED').length;

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Department Leave Approvals</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
              Department Scoped
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Review leave applications. Each approved leave day reduces student attendance by 2%.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs font-bold text-amber-700 dark:text-amber-300">
            ⏳ {pendingLeavesCount} Pending Review
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300">
            ✅ {approvedLeavesCount} Approved
          </div>
        </div>
      </div>

      {/* Leave Requests Table */}
      <div className="card p-0 overflow-hidden shadow-sm">
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-100/60 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 uppercase text-[11px] font-bold tracking-wider border-b border-slate-200 dark:border-slate-800">
                  <th className="px-6 py-4">Reg No</th>
                  <th className="px-6 py-4">Student Name</th>
                  <th className="px-6 py-4">Leave Duration (Days)</th>
                  <th className="px-6 py-4">Reason</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {leaves.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-slate-400 dark:text-slate-500 font-medium">
                      No leave requests submitted in your department yet.
                    </td>
                  </tr>
                ) : (
                  leaves.map(lr => {
                    const days = getLeaveDuration(lr.startDate, lr.endDate);
                    return (
                      <tr key={lr.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-6 py-4 font-mono font-bold text-xs text-slate-900 dark:text-slate-100">
                          {lr.regNo}
                        </td>
                        <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">
                          {lr.studentName}
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                            {lr.startDate} to {lr.endDate}
                          </span>
                          <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 block mt-0.5">
                            {days} {days === 1 ? 'Day' : 'Days'} (-{days * 2}% impact)
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs text-slate-500 max-w-xs truncate">
                          {lr.reason}
                        </td>
                      <td className="px-6 py-4">
                        {getStatusBadge(lr.status)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleStatusChange(lr.id, 'APPROVED')}
                            disabled={lr.status === 'APPROVED'}
                            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 hover:bg-emerald-100 border border-emerald-200 dark:border-emerald-800 disabled:opacity-40"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleStatusChange(lr.id, 'REJECTED')}
                            disabled={lr.status === 'REJECTED'}
                            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 hover:bg-rose-100 border border-rose-200 dark:border-rose-800 disabled:opacity-40"
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};
