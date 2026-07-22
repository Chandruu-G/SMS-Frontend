import { useState, useEffect, useCallback } from 'react';
import { getStudentAttendance, getStudentLeaveRequests, addStudentAttendance, deleteStudentAttendance } from '../../api/adminStudents';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import toast from 'react-hot-toast';
import { X, Trash2, Plus, Calendar, ShieldCheck, CheckCircle2, Clock, XCircle, Info, FileText } from 'lucide-react';
import { LoadingSpinner } from '../../components/LoadingSpinner';

const attendanceSchema = z.object({
  date: z.string().min(1, 'Date is required'),
  subjectName: z.string().min(2, 'Subject name is required'),
  status: z.enum(['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'])
});

export const ManageAttendanceModal = ({ isOpen, onClose, student }) => {
  const [attendance, setAttendance] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(attendanceSchema),
    defaultValues: { 
      date: new Date().toISOString().split('T')[0], 
      subjectName: '', 
      status: 'PRESENT' 
    }
  });

  const fetchAttendanceAndLeaves = useCallback(async () => {
    if (!student) return;
    try {
      setLoading(true);
      const [attData, leaveData] = await Promise.all([
        getStudentAttendance(student.id).catch(() => []),
        getStudentLeaveRequests(student.id).catch(() => [])
      ]);
      setAttendance(attData || []);
      setLeaveRequests(leaveData || []);
    } catch (error) {
      toast.error('Failed to load attendance records');
    } finally {
      setLoading(false);
    }
  }, [student]);

  useEffect(() => {
    if (isOpen) {
      fetchAttendanceAndLeaves();
      setShowAddForm(false);
      reset({ date: new Date().toISOString().split('T')[0], subjectName: '', status: 'PRESENT' });
    }
  }, [isOpen, student, fetchAttendanceAndLeaves, reset]);

  if (!isOpen || !student) return null;

  // Duration in days calculation helper
  const getLeaveDuration = (startDate, endDate) => {
    if (!startDate) return 1;
    if (!endDate) return 1;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return isNaN(diffDays) || diffDays <= 0 ? 1 : diffDays;
  };

  const approvedLeaves = leaveRequests.filter(l => l.status === 'APPROVED');
  const pendingLeaves = leaveRequests.filter(l => l.status === 'PENDING');

  const approvedDays = approvedLeaves.reduce((sum, l) => sum + getLeaveDuration(l.startDate, l.endDate), 0);
  const absentCount = attendance.filter(a => a.status === 'ABSENT').length;

  const leaveDeduction = approvedDays * 2;
  const absentDeduction = absentCount * 5;
  const currentStanding = Math.max(0, 100 - leaveDeduction - absentDeduction);

  const onSubmit = async (data) => {
    try {
      setAdding(true);
      await addStudentAttendance(student.id, data);
      toast.success('Attendance recorded');
      reset({ date: new Date().toISOString().split('T')[0], subjectName: '', status: 'PRESENT' });
      setShowAddForm(false);
      fetchAttendanceAndLeaves();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to record attendance');
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (attendanceId) => {
    if (window.confirm('Are you sure you want to delete this attendance record?')) {
      try {
        await deleteStudentAttendance(attendanceId);
        toast.success('Attendance record deleted');
        fetchAttendanceAndLeaves();
      } catch (error) {
        toast.error('Failed to delete attendance record');
      }
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'PRESENT': return 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800';
      case 'ABSENT': return 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800';
      case 'LATE': return 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800';
      case 'EXCUSED': return 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800';
      default: return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-400';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden my-8 flex flex-col max-h-[90vh] border border-slate-200 dark:border-slate-800">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 text-white font-bold flex items-center justify-center text-sm shadow-md">
              {student.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{student.name}</h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                  {student.department}
                </span>
              </div>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400">{student.regNo}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          
          {/* Standing Summary Card */}
          <div className="bg-gradient-to-r from-indigo-950/40 via-slate-900 to-emerald-950/40 border border-indigo-500/30 rounded-2xl p-4 sm:p-5 text-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-300 uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Attendance Standing Breakdown</span>
              </div>
              <div className="text-xs text-slate-300">
                Initial Score: <strong className="text-emerald-400">100%</strong> • Approved Leave Duration: <strong className="text-amber-400">{approvedDays} Days (-{leaveDeduction}%)</strong> • Absences: <strong className="text-rose-400">{absentCount} (-{absentDeduction}%)</strong>
              </div>
            </div>

            <div className="px-5 py-2.5 bg-slate-800/90 border border-slate-700 rounded-2xl text-center shadow-md">
              <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Overall Score</span>
              <span className={`text-2xl font-black ${currentStanding >= 75 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {currentStanding}%
              </span>
            </div>
          </div>

          {/* Section 1: Applied Leave Requests & Absences */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-500" />
              <span>Applied Student Leave Requests ({leaveRequests.length})</span>
            </h3>

            {leaveRequests.length === 0 ? (
              <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-400 text-center font-medium">
                No leave requests filed by {student.name}.
              </div>
            ) : (
              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-100/70 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-3">Duration (Dates)</th>
                      <th className="px-4 py-3">Total Days</th>
                      <th className="px-4 py-3">Reason</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {leaveRequests.map(l => {
                      const duration = getLeaveDuration(l.startDate, l.endDate);
                      return (
                        <tr key={l.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                          <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-200">
                            {l.startDate} to {l.endDate}
                          </td>
                          <td className="px-4 py-3 font-bold text-amber-600 dark:text-amber-400">
                            {duration} {duration === 1 ? 'Day' : 'Days'} (-{duration * 2}% impact if approved)
                          </td>
                          <td className="px-4 py-3 text-slate-500 max-w-xs truncate">{l.reason}</td>
                          <td className="px-4 py-3">
                            <span className={`px-2.5 py-1 rounded-full font-bold text-[11px] border ${
                              l.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300' :
                              l.status === 'REJECTED' ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300' :
                              'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300'
                            }`}>
                              {l.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Section 2: Subject Attendance Logs */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-500" />
                <span>Subject Session Attendance Records ({attendance.length})</span>
              </h3>
              {!showAddForm && (
                <button onClick={() => setShowAddForm(true)} className="btn-secondary text-xs py-1.5 px-3 flex items-center font-bold">
                  <Plus className="w-3.5 h-3.5 mr-1" /> Add Record
                </button>
              )}
            </div>

            {showAddForm && (
              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider">New Attendance Entry</h4>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Date</label>
                      <input type="date" {...register('date')} className={`input-field py-1.5 text-xs ${errors.date ? 'border-rose-500' : ''}`} />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Subject</label>
                      <input type="text" {...register('subjectName')} className={`input-field py-1.5 text-xs ${errors.subjectName ? 'border-rose-500' : ''}`} placeholder="e.g. Mathematics" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Status</label>
                      <select {...register('status')} className="input-field py-1.5 text-xs font-semibold">
                        <option value="PRESENT">Present</option>
                        <option value="ABSENT">Absent</option>
                        <option value="LATE">Late</option>
                        <option value="EXCUSED">Excused</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2 justify-end">
                    <button type="button" onClick={() => setShowAddForm(false)} className="btn-secondary py-1.5 px-3 text-xs font-semibold">Cancel</button>
                    <button type="submit" disabled={adding} className="btn-primary py-1.5 px-4 text-xs font-bold flex items-center justify-center min-w-[80px]">
                      {adding ? <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : 'Save Record'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {loading ? (
              <LoadingSpinner />
            ) : attendance.length === 0 ? (
              <div className="text-center py-8 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 border-dashed text-xs text-slate-400">
                <Calendar className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                No custom subject attendance sessions recorded yet. Starting attendance standing remains <strong className="text-emerald-500">100%</strong>.
              </div>
            ) : (
              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-100/70 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Subject</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {attendance.sort((a, b) => new Date(b.date) - new Date(a.date)).map((record) => (
                      <tr key={record.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3 whitespace-nowrap font-medium text-slate-800 dark:text-slate-200">
                          {new Date(record.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-200">{record.subjectName}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${getStatusColor(record.status)}`}>
                            {record.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button onClick={() => handleDelete(record.id)} className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
