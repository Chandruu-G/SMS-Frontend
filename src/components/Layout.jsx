import { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useTheme } from '../theme/ThemeContext';
import { 
  LogOut, User, Users, Home, LayoutDashboard, KeyRound, UserCheck, UserPlus,
  GraduationCap, Calendar, Sun, Moon, Megaphone, Menu, X, ChevronRight, Sparkles 
} from 'lucide-react';

export const Layout = () => {
  const { user, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isAdmin = user?.role === 'ADMIN';
  const isTeacher = user?.role === 'TEACHER';

  const navItems = isAdmin ? [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Students', path: '/admin/students', icon: Users },
    { name: 'Teachers', path: '/admin/teachers', icon: UserCheck },
    { name: 'Pending Approvals', path: '/admin/approvals', icon: UserPlus },
    { name: 'Assessment Grades', path: '/admin/assessment-grades', icon: GraduationCap },
    { name: 'Announcements', path: '/admin/announcements', icon: Megaphone },
    { name: 'Leave Approvals', path: '/admin/leave', icon: Calendar },
  ] : isTeacher ? [
    { name: 'Teacher Dashboard', path: '/teacher', icon: LayoutDashboard },
    { name: 'Department Students', path: '/teacher/students', icon: Users },
    { name: 'Assessments & Grading', path: '/teacher/assessments', icon: GraduationCap },
    { name: 'Department Announcements', path: '/teacher/announcements', icon: Megaphone },
    { name: 'Department Leaves', path: '/teacher/leave', icon: Calendar },
  ] : [
    { name: 'My Profile', path: '/student/profile', icon: User },
    { name: 'My Department', path: '/student/department', icon: Users },
    { name: 'Announcements', path: '/student/announcements', icon: Megaphone },
    { name: 'My Attendance', path: '/student/attendance', icon: Calendar },
    { name: 'My Marks', path: '/student/marks', icon: GraduationCap },
    { name: 'My Assessments', path: '/student/assessments', icon: GraduationCap },
    { name: 'Leave Request', path: '/student/leave', icon: Calendar },
    { name: 'Change Password', path: '/student/change-password', icon: KeyRound },
  ];

  // Derive Current Page Title
  const activeNavItem = navItems.find(item => 
    location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path))
  );
  const pageTitle = activeNavItem ? activeNavItem.name : 'Portal';

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 flex ${isDarkMode ? 'bg-[#090d16] text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside 
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 flex flex-col transition-all duration-300 transform ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${
          isDarkMode 
            ? 'bg-slate-900/90 border-r border-slate-800/80' 
            : 'bg-white/90 border-r border-slate-200/80 shadow-sm'
        } backdrop-blur-xl`}
      >
        {/* Brand Header */}
        <div className={`h-20 flex items-center justify-between px-6 border-b ${isDarkMode ? 'border-slate-800/80' : 'border-slate-100'}`}>
          <Link to={isAdmin ? '/admin' : '/student/profile'} className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-indigo-400 flex items-center justify-center text-white shadow-md shadow-indigo-500/30 group-hover:scale-105 transition-transform">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight gradient-text block">
                EduPulse
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 dark:text-slate-500 block">
                {isAdmin ? 'Admin Console' : isTeacher ? 'Teacher Staff Portal' : 'Student Hub'}
              </span>
            </div>
          </Link>
          
          <button 
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 rounded-lg lg:hidden text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1.5">
          <div className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Navigation
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
            
            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`group relative flex items-center px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
                  isActive 
                    ? (isDarkMode 
                        ? 'bg-indigo-600/15 text-indigo-400 font-semibold border border-indigo-500/20' 
                        : 'bg-indigo-50 text-indigo-700 font-semibold border border-indigo-100 shadow-sm')
                    : (isDarkMode 
                        ? 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200' 
                        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900')
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-indigo-600 dark:bg-indigo-400 rounded-r-full shadow-glow-primary" />
                )}
                <Icon className={`mr-3.5 h-5 w-5 transition-transform duration-200 group-hover:scale-110 ${
                  isActive 
                    ? (isDarkMode ? 'text-indigo-400' : 'text-indigo-600') 
                    : (isDarkMode ? 'text-slate-500 group-hover:text-slate-300' : 'text-slate-400 group-hover:text-slate-700')
                }`} />
                <span>{item.name}</span>
                {isActive && <ChevronRight className="ml-auto h-4 w-4 opacity-75" />}
              </Link>
            );
          })}
        </div>

        {/* User Footer */}
        <div className={`p-4 m-4 rounded-2xl border transition-colors ${
          isDarkMode 
            ? 'bg-slate-800/40 border-slate-800' 
            : 'bg-slate-50 border-slate-200/70'
        }`}>
          <div className="flex items-center mb-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 text-white font-bold flex items-center justify-center text-sm shadow-md">
                {user?.username?.charAt(0).toUpperCase() || 'U'}
              </div>
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full" />
            </div>
            <div className="ml-3 truncate flex-1">
              <div className="text-sm font-bold truncate text-slate-800 dark:text-slate-100">{user?.username}</div>
              <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                isAdmin 
                  ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/50' 
                  : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50'
              }`}>
                {user?.role}
              </span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center justify-center w-full px-3 py-2 text-xs font-semibold rounded-xl transition-all duration-200 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 border border-transparent hover:border-rose-200 dark:hover:border-rose-900/30"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Top Navigation Bar */}
        <header className={`h-20 flex items-center justify-between px-4 sm:px-8 glass-header z-30 transition-colors`}>
          
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Breadcrumb / Title */}
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500 font-medium">
                <span>{isAdmin ? 'Admin Portal' : 'Student Portal'}</span>
                <ChevronRight className="h-3 w-3" />
                <span className="text-slate-600 dark:text-slate-300">{pageTitle}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                {pageTitle}
              </h1>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3">
            
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className={`p-2.5 rounded-xl border transition-all duration-300 flex items-center justify-center ${
                isDarkMode 
                  ? 'bg-slate-800/80 border-slate-700/80 text-amber-400 hover:bg-slate-700 hover:border-amber-400/50' 
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200'
              }`}
              title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            {/* Mobile Logout Quick Icon */}
            <button 
              onClick={handleLogout} 
              className="p-2.5 rounded-xl border border-rose-200 dark:border-rose-900/30 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 lg:hidden"
              title="Sign Out"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* Page Main Content Container */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6">
          <Outlet />
        </main>
      </div>

    </div>
  );
};
