import { useState, useEffect } from 'react';
import { getPendingUsers, approveUser, rejectUser } from '../../api/auth';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { UserCheck, UserX, ShieldAlert, CheckCircle, Clock, Search, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

export const AdminApprovals = () => {
  const [pendingUsers, setPendingUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchPending = async () => {
    try {
      setLoading(true);
      const data = await getPendingUsers();
      setPendingUsers(data || []);
    } catch (error) {
      toast.error('Failed to load pending registrations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleApprove = async (userId, username) => {
    try {
      setActionLoadingId(userId);
      await approveUser(userId);
      toast.success(`User ${username} approved successfully!`);
      setPendingUsers(prev => prev.filter(u => u.userId !== userId));
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to approve user');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleReject = async (userId, username) => {
    if (!window.confirm(`Are you sure you want to reject registration for ${username}?`)) return;

    try {
      setActionLoadingId(userId);
      await rejectUser(userId);
      toast.success(`User ${username} registration rejected.`);
      setPendingUsers(prev => prev.filter(u => u.userId !== userId));
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to reject user');
    } finally {
      setActionLoadingId(null);
    }
  };

  const filteredUsers = pendingUsers.filter(u => 
    u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.department?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Registration Approvals</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-400 border border-amber-200 dark:border-amber-800 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>Pending Action</span>
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Review and approve self-registered student and teacher accounts
          </p>
        </div>

        <button 
          onClick={fetchPending} 
          className="btn-secondary flex items-center gap-2 text-xs py-2 px-3"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="card p-4 flex items-center gap-3">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search by name, username/regNo, or department..."
          className="bg-transparent border-none outline-none text-xs w-full text-slate-800 dark:text-slate-100 placeholder-slate-400"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Pending List */}
      {loading ? (
        <LoadingSpinner />
      ) : filteredUsers.length === 0 ? (
        <div className="card text-center py-16 space-y-3">
          <CheckCircle className="w-12 h-12 text-emerald-500/80 mx-auto" />
          <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">No Pending Approvals</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            All registration requests have been reviewed. New user requests will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-3xl bg-white dark:bg-slate-900 shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/80 dark:bg-slate-800/80 text-slate-500 font-bold uppercase border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4">User Details</th>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredUsers.map(u => (
                <tr key={u.userId} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-900 dark:text-slate-100">{u.name}</div>
                    <div className="text-[11px] font-mono text-indigo-500 font-semibold">{u.username}</div>
                    {u.email && <div className="text-[11px] text-slate-400">{u.email}</div>}
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">
                    {u.department}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold tracking-wider uppercase ${
                      u.role === 'STUDENT'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                        : 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-400 border border-purple-200 dark:border-purple-800'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleApprove(u.userId, u.username)}
                        disabled={actionLoadingId === u.userId}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 shadow-sm transition-all"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Approve</span>
                      </button>
                      <button
                        onClick={() => handleReject(u.userId, u.username)}
                        disabled={actionLoadingId === u.userId}
                        className="px-3 py-1.5 rounded-xl bg-rose-600/10 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 dark:border-rose-900/30 font-bold text-xs flex items-center gap-1 transition-all"
                      >
                        <UserX className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
