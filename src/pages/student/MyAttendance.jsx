import { useState, useEffect } from 'react';
import { getMyAttendance } from '../../api/student';
import { getMyLeaveRequests } from '../../api/leaveRequests';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { Calendar, CheckCircle2, XCircle, Clock, Info, ShieldCheck, FileText } from 'lucide-react';
import { useTheme } from '../../theme/ThemeContext';
import toast from 'react-hot-toast';

export const MyAttendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isDarkMode } = useTheme();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [attData, leaveData] = await Promise.all([
          getMyAttendance().catch(() => []),
          getMyLeaveRequests().catch(() => [])
        ]);
        setAttendance(attData || []);
        setLeaveRequests(leaveData || []);
      } catch (error) {
        toast.error('Failed to load attendance records');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner />;

  // Calculate leave duration in days
  const getLeaveDuration = (startDate, endDate) => {
    if (!startDate) return 1;
    if (!endDate) return 1;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return isNaN(diffDays) || diffDays <= 0 ? 1 : diffDays;
  };

  const approvedLeavesList = leaveRequests.filter(l => l.status === 'APPROVED');
  const pendingLeavesList = leaveRequests.filter(l => l.status === 'PENDING');
  const rejectedLeavesList = leaveRequests.filter(l => l.status === 'REJECTED');

  const approvedLeaveDays = approvedLeavesList.reduce((sum, l) => sum + getLeaveDuration(l.startDate, l.endDate), 0);
  const pendingLeaveDays = pendingLeavesList.reduce((sum, l) => sum + getLeaveDuration(l.startDate, l.endDate), 0);
  const rejectedLeaveDays = rejectedLeavesList.reduce((sum, l) => sum + getLeaveDuration(l.startDate, l.endDate), 0);

  const absentCount = attendance.filter(a => a.status === 'ABSENT').length;
  const totalClasses = attendance.length;

  // Leave duration reduction: 2% per approved leave day
  const leaveDeduction = approvedLeaveDays * 2;
  const absentDeduction = absentCount * 5;
  const attendancePercentage = Math.max(0, 100 - leaveDeduction - absentDeduction);

  const pieData = [
    { name: 'Base Attendance Standing', value: attendancePercentage, color: '#10b981' },
    { name: 'Approved Leave Days (-2%/day)', value: leaveDeduction, color: '#f59e0b' },
    { name: 'Class Absences (-5%/day)', value: absentDeduction, color: '#f43f5e' }
  ].filter(item => item.value > 0);

  const getStatusColor = (status) => {
    switch(status) {
      case 'PRESENT': return 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800';
      case 'ABSENT': return 'text-rose-700 bg-rose-50 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800';
      case 'LATE': return 'text-amber-700 bg-amber-50 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800';
      case 'EXCUSED': return 'text-blue-700 bg-blue-50 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800';
      default: return 'text-slate-700 bg-slate-50';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'PRESENT': return <CheckCircle2 className="w-4 h-4 mr-1.5" />;
      case 'ABSENT': return <XCircle className="w-4 h-4 mr-1.5" />;
      case 'LATE': return <Clock className="w-4 h-4 mr-1.5" />;
      case 'EXCUSED': return <Info className="w-4 h-4 mr-1.5" />;
      default: return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-700 pb-4">
        <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-950/50 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400">
          <Calendar className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">My Attendance Progress</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Initial score: 100%. Approved leaves reduce 2% per day based on leave duration.</p>
        </div>
      </div>

      {/* Leave Reduction Banner */}
      <div className="bg-gradient-to-r from-emerald-950/30 via-slate-900 to-indigo-950/30 border border-emerald-500/30 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-xl">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-100">Attendance Score & Leave Duration Policy</h4>
            <p className="text-xs text-slate-300 mt-0.5">
              Base: <strong className="text-emerald-400">100%</strong> • Approved Leave Duration: <strong className="text-amber-400">{approvedLeaveDays} Days (-{leaveDeduction}%)</strong> • Pending Approval: <strong className="text-indigo-300">{pendingLeavesList.length} Requests ({pendingLeaveDays} Days)</strong>
            </p>
          </div>
        </div>
        <div className="px-4 py-2 bg-slate-800/80 border border-slate-700 rounded-xl text-center">
          <span className="text-[11px] text-slate-400 block uppercase font-bold">Current Standing</span>
          <span className={`text-2xl font-black ${attendancePercentage >= 75 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {attendancePercentage}%
          </span>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card flex flex-col justify-center items-center">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-2">Attendance & Leave Breakdown</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: isDarkMode ? '#1e293b' : '#fff', borderColor: isDarkMode ? '#334155' : '#e2e8f0', color: isDarkMode ? '#f8fafc' : '#0f172a', borderRadius: '8px' }}
                  itemStyle={{ color: isDarkMode ? '#e2e8f0' : '#475569' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="card p-6 border-t-4 border-t-emerald-500 flex flex-col justify-center">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Total Attendance %</p>
            <h3 className={`text-4xl font-bold ${attendancePercentage >= 75 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              {attendancePercentage}%
            </h3>
            <p className="text-xs text-slate-400 mt-1">Starting score: 100%</p>
          </div>
          <div className="card p-6 border-t-4 border-t-amber-500 flex flex-col justify-center">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Approved Leave Days</p>
            <h3 className="text-3xl font-bold text-amber-600 dark:text-amber-400">{approvedLeaveDays} Days</h3>
            <p className="text-xs text-amber-500 mt-1">{approvedLeavesList.length} Approved Requests (-{leaveDeduction}%)</p>
          </div>
          <div className="card p-6 border-t-4 border-t-indigo-500 flex flex-col justify-center">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Pending Approval Requests</p>
            <h3 className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">{pendingLeavesList.length}</h3>
            <p className="text-xs text-indigo-500 mt-1">{pendingLeaveDays} Days Awaiting Teacher Approval</p>
          </div>
          <div className="card p-6 border-t-4 border-t-rose-500 flex flex-col justify-center">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Unapproved / Rejected Leaves</p>
            <h3 className="text-3xl font-bold text-rose-600 dark:text-rose-400">{rejectedLeavesList.length}</h3>
            <p className="text-xs text-rose-500 mt-1">{rejectedLeaveDays} Unapproved Days</p>
          </div>
        </div>
      </div>

      {/* Detailed History */}
      <div className="card p-0 overflow-hidden shadow-sm">
        <div className="bg-slate-50 dark:bg-slate-800/50 px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">Attendance & Leave Log</h2>
          <span className="text-xs text-slate-400 font-medium">{attendance.length} Subject Sessions</span>
        </div>
        
        {totalClasses === 0 ? (
          <div className="text-center py-10 px-4">
            <Calendar className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">No subject attendance sessions logged yet</p>
            <p className="text-xs text-slate-400 mt-1">Your default starting attendance score remains <strong className="text-emerald-500">100%</strong>.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
              <thead className="bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider font-semibold border-b border-slate-100 dark:border-slate-700">
                <tr>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Subject</th>
                  <th className="px-6 py-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {attendance.map((record) => (
                  <tr key={record.id} className="border-b border-slate-50 dark:border-slate-700/50 last:border-0 hover:bg-slate-50/50 dark:hover:bg-slate-700/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-200">
                      {new Date(record.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                    </td>
                    <td className="px-6 py-4">{record.subjectName}</td>
                    <td className="px-6 py-4 text-right">
                      <span className={`inline-flex items-center justify-center px-2.5 py-1.5 rounded-lg text-xs font-bold border ${getStatusColor(record.status)}`}>
                        {getStatusIcon(record.status)}
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
