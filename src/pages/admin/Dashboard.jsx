import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, GraduationCap, Building2, TrendingUp, AlertCircle, Plus, Megaphone, Calendar, ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';
import { getAnalytics } from '../../api/adminStudents';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';
import { useTheme } from '../../theme/ThemeContext';

export const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { isDarkMode } = useTheme();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getAnalytics();
        setStats(data);
      } catch (err) {
        setError('Failed to load dashboard analytics');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return (
    <div className="p-8 text-center text-rose-500 font-medium flex items-center justify-center gap-2 bg-rose-50 dark:bg-rose-950/30 rounded-2xl border border-rose-200 dark:border-rose-900/50">
      <AlertCircle className="w-5 h-5" /> {error}
    </div>
  );

  // Format data for Recharts
  const departmentData = Object.entries(stats?.studentsByDepartment || {}).map(([name, count]) => ({
    name: String(name),
    count: Number(count || 0)
  }));

  const semesterData = Object.entries(stats?.averageMarksBySemester || {}).map(([name, avg]) => {
    const semLabel = name.toLowerCase().startsWith('semester') 
      ? name.replace(/semester\s*/i, 'Sem ') 
      : `Sem ${name}`;
    const numAvg = typeof avg === 'number' && !isNaN(avg) ? Number(avg.toFixed(1)) : 0;
    return { name: semLabel, avg: numAvg };
  }).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

  const chartColors = {
    text: isDarkMode ? '#94a3b8' : '#64748b',
    grid: isDarkMode ? '#1e293b' : '#f1f5f9',
    barFill: '#6366f1',
    areaStroke: '#10b981'
  };

  const currentDateStr = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Welcome Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 p-6 sm:p-8 text-white shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-violet-500/20 rounded-full blur-2xl translate-y-1/2 pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>System Administration Overview</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Welcome back, Administrator 👋
            </h1>
            <p className="text-indigo-200/80 text-sm mt-1 max-w-xl">
              {currentDateStr} • Monitor academic performance, department statistics, and pending administrative workflows.
            </p>
          </div>

          {/* Quick Action Pills */}
          <div className="flex flex-wrap items-center gap-3">
            <Link 
              to="/admin/students" 
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-xl text-xs font-semibold text-white transition-all flex items-center gap-2 border border-white/10"
            >
              <Users className="w-4 h-4" />
              Manage Directory
            </Link>
            <Link 
              to="/admin/announcements" 
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-semibold text-white transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/30"
            >
              <Megaphone className="w-4 h-4" />
              Post Notice
            </Link>
          </div>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Students" 
          value={stats?.totalStudents || 0} 
          icon={<Users className="w-6 h-6 text-indigo-500" />} 
          bgGradient="from-indigo-500/10 to-violet-500/10"
          borderGlow="hover:border-indigo-500/50"
          trend="Active enrolled learners"
        />
        <StatCard 
          title="Departments" 
          value={stats?.departmentsCount || 0} 
          icon={<Building2 className="w-6 h-6 text-sky-500" />} 
          bgGradient="from-sky-500/10 to-indigo-500/10"
          borderGlow="hover:border-sky-500/50"
          trend="Faculties & Divisions"
        />
        <StatCard 
          title="Active Semesters" 
          value={stats?.activeSemesters || 0} 
          icon={<GraduationCap className="w-6 h-6 text-emerald-500" />} 
          bgGradient="from-emerald-500/10 to-teal-500/10"
          borderGlow="hover:border-emerald-500/50"
          trend="Current academic cycle"
        />
        <StatCard 
          title="Avg Performance" 
          value={`${stats?.performanceMetric || 0}%`} 
          icon={<TrendingUp className="w-6 h-6 text-amber-500" />} 
          bgGradient="from-amber-500/10 to-rose-500/10"
          borderGlow="hover:border-amber-500/50"
          trend="Overall marks score"
        />
      </div>

      {/* Department Student Breakdown Summary Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-indigo-500" />
            <span>Department Student Counts</span>
          </h2>
          <span className="text-xs text-slate-400 font-medium">
            Total Enrolled: <strong className="text-indigo-600 dark:text-indigo-400">{stats?.totalStudents || 0} Students</strong>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {Object.entries(stats?.studentsByDepartment || {}).map(([dept, count]) => {
            const percentage = stats?.totalStudents ? ((count / stats.totalStudents) * 100).toFixed(1) : 0;
            return (
              <Link 
                key={dept} 
                to="/admin/students" 
                className="card p-4 hover:border-indigo-500/50 hover:shadow-md transition-all group relative overflow-hidden"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/50 dark:border-indigo-800/50">
                    {dept}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400">
                    {percentage}%
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {count}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">Students</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Department Distribution Chart */}
        <div className="card shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Students by Department</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500">Distribution across major branches</p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Building2 className="w-5 h-5" />
            </div>
          </div>

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={1}/>
                    <stop offset="100%" stopColor="#4338ca" stopOpacity={0.8}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
                <XAxis dataKey="name" stroke={chartColors.text} tick={{fill: chartColors.text, fontSize: 12}} />
                <YAxis stroke={chartColors.text} tick={{fill: chartColors.text, fontSize: 12}} allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: isDarkMode ? '#1e293b' : '#ffffff', 
                    borderColor: isDarkMode ? '#334155' : '#e2e8f0', 
                    color: isDarkMode ? '#f8fafc' : '#0f172a',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)'
                  }}
                  cursor={{fill: isDarkMode ? 'rgba(51, 65, 85, 0.4)' : 'rgba(241, 245, 249, 0.8)'}}
                />
                <Bar dataKey="count" fill="url(#barGradient)" radius={[8, 8, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Average Marks Chart */}
        <div className="card shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Average Marks Trend</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500">Semester-wise score progression</p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={semesterData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAvgGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.5}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
                <XAxis dataKey="name" stroke={chartColors.text} tick={{fill: chartColors.text, fontSize: 12}} />
                <YAxis stroke={chartColors.text} tick={{fill: chartColors.text, fontSize: 12}} domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: isDarkMode ? '#1e293b' : '#ffffff', 
                    borderColor: isDarkMode ? '#334155' : '#e2e8f0', 
                    color: isDarkMode ? '#f8fafc' : '#0f172a',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Area type="monotone" dataKey="avg" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorAvgGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

    </div>
  );
};

const StatCard = ({ title, value, icon, bgGradient, borderGlow, trend }) => (
  <div className={`card relative overflow-hidden group border transition-all duration-300 ${borderGlow}`}>
    <div className={`absolute inset-0 bg-gradient-to-br ${bgGradient} opacity-50 pointer-events-none`} />
    <div className="relative z-10">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{title}</span>
        <div className="w-11 h-11 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
          {icon}
        </div>
      </div>
      <h3 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">{value}</h3>
      {trend && (
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-2 flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 inline" />
          {trend}
        </p>
      )}
    </div>
  </div>
);
