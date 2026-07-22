import { useState, useEffect } from 'react';
import { getTeacherDashboard } from '../../api/teacher';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { Users, FileCheck, Calendar, ShieldCheck, ChevronRight, Sparkles, UserCheck, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export const TeacherDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const data = await getTeacherDashboard();
        setStats(data);
      } catch (error) {
        toast.error('Failed to load teacher dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Banner Card */}
      <div className="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 text-white overflow-hidden shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold text-white mb-3">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              <span>Department Scoped Staff Console</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {stats?.teacherName}!
            </h1>
            <p className="text-emerald-100 text-xs sm:text-sm mt-1 max-w-xl">
              Managing Department: <strong className="text-white bg-white/20 px-2 py-0.5 rounded-md">{stats?.department}</strong>. Assessments & leave approvals are strictly confidential to your department.
            </p>
          </div>
          <Link
            to="/teacher/assessments"
            className="px-5 py-2.5 bg-white text-emerald-800 rounded-xl font-bold text-sm shadow-md hover:bg-emerald-50 transition-all flex items-center gap-2"
          >
            <BookOpen className="w-4 h-4" />
            <span>New Assessment</span>
          </Link>
        </div>
      </div>

      {/* Top 3 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        
        {/* Card 1: Department Students */}
        <div className="card p-6 border-l-4 border-l-indigo-500 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Department Students</span>
            <div className="text-3xl font-black text-slate-900 dark:text-slate-100 mt-1">{stats?.totalDepartmentStudents}</div>
            <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 mt-1 block">In {stats?.department} Dept</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Card 2: Active Assessments */}
        <div className="card p-6 border-l-4 border-l-emerald-500 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Department Assessments</span>
            <div className="text-3xl font-black text-slate-900 dark:text-slate-100 mt-1">{stats?.activeAssessmentsCount}</div>
            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 mt-1 block">Confidential & Active</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <FileCheck className="w-6 h-6" />
          </div>
        </div>

        {/* Card 3: Pending Leaves */}
        <div className="card p-6 border-l-4 border-l-amber-500 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Pending Leave Requests</span>
            <div className="text-3xl font-black text-slate-900 dark:text-slate-100 mt-1">{stats?.pendingLeaveRequestsCount}</div>
            <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 mt-1 block">Requires Review</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Calendar className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Grid: Department Students & Active Assessments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recent Students List */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Department Students ({stats?.department})
            </h2>
            <Link to="/teacher/students" className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {stats?.recentDepartmentStudents?.map(s => (
              <div key={s.id} className="py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 text-white font-bold flex items-center justify-center text-xs shadow-xs">
                    {s.name?.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">{s.name}</div>
                    <div className="text-xs text-slate-400 font-mono">{s.regNo} • Sem {s.semester}</div>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                  {s.department}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Active Assessments List */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Active Assessments
            </h2>
            <Link to="/teacher/assessments" className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
              <span>Manage & Grade</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {stats?.recentAssessments?.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                No active assessments for {stats?.department} yet.
              </div>
            ) : (
              stats?.recentAssessments?.map(a => (
                <div key={a.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">{a.title}</div>
                    <div className="text-xs text-slate-400">{a.subjectName} • Due: {a.dueDate}</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                    Max: {a.maxMarks} pts
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
