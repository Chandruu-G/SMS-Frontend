import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '../auth/AuthContext';
import { loginApi, registerApi } from '../api/auth';
import toast from 'react-hot-toast';
import { useTheme } from '../theme/ThemeContext';
import { Sun, Moon, User, Lock, GraduationCap, Eye, EyeOff, Sparkles, ShieldCheck, ArrowRight, UserPlus, Building, Mail } from 'lucide-react';

const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

export const Login = () => {
  const { login } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  // Register Form State
  const [regName, setRegName] = useState('');
  const [regDept, setRegDept] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState('STUDENT');

  const { register, handleSubmit, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(loginSchema)
  });

  const handleDemoFill = (userType) => {
    if (userType === 'admin') {
      setValue('username', 'admin');
      setValue('password', 'admin@123');
    } else if (userType === 'teacher') {
      setValue('username', 'Rameshkumar@23');
      setValue('password', 'teacher@123');
    } else {
      setValue('username', '2026CSE001');
      setValue('password', 'student@123');
    }
  };

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      const res = await loginApi(data);
      
      const { token, type, ...userData } = res;
      login(userData, token);
      
      toast.success(`Welcome back, ${userData.username}!`);
      
      if (userData.firstLoginResetRequired) {
        navigate('/student/change-password');
      } else if (userData.role === 'ADMIN') {
        navigate('/admin');
      } else if (userData.role === 'TEACHER') {
        navigate('/teacher');
      } else {
        navigate('/student/profile');
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Invalid credentials or account pending approval');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!regName || !regDept || !regUsername || !regPassword) {
      toast.error('Please fill in Name, Department, Username, and Password');
      return;
    }

    try {
      setIsLoading(true);
      const res = await registerApi({
        name: regName,
        department: regDept,
        username: regUsername,
        email: regEmail,
        password: regPassword,
        role: regRole
      });

      toast.success(res.message || 'Registered! Waiting for admin approval.');
      setIsRegistering(false);
      setRegName('');
      setRegDept('');
      setRegUsername('');
      setRegEmail('');
      setRegPassword('');
    } catch (error) {
      toast.error(error.response?.data?.error || error.response?.data?.message || 'Already existing credentials. Username, Email or Registration ID is already registered.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 sm:p-6 relative overflow-hidden transition-colors duration-300 ${
      isDarkMode ? 'bg-[#090d16] text-slate-100' : 'bg-slate-100 text-slate-900'
    } selection:bg-indigo-500 selection:text-white`}>
      
      {/* Top Right Floating Theme Toggle */}
      <div className="absolute top-6 right-6 z-50">
        <button
          onClick={toggleTheme}
          type="button"
          className={`p-2.5 sm:px-4 sm:py-2.5 rounded-2xl border transition-all duration-300 flex items-center gap-2 font-bold text-xs shadow-lg backdrop-blur-xl ${
            isDarkMode 
              ? 'bg-slate-900/80 border-slate-700/80 text-amber-400 hover:bg-slate-800 hover:border-amber-400/50' 
              : 'bg-white/90 border-slate-200 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200'
          }`}
          title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {isDarkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-600" />}
          <span className="hidden sm:inline">{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
      </div>

      {/* Dynamic Animated Mesh Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-indigo-600/30 rounded-full mix-blend-screen filter blur-[120px] opacity-70 animate-blob" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-violet-600/30 rounded-full mix-blend-screen filter blur-[120px] opacity-70 animate-blob animation-delay-2000" />
      <div className="absolute top-[30%] right-[20%] w-[350px] h-[350px] bg-emerald-600/20 rounded-full mix-blend-screen filter blur-[100px] opacity-50 animate-blob animation-delay-4000" />
      
      {/* Decorative Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293712_1px,transparent_1px),linear-gradient(to_bottom,#1f293712_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10 animate-slide-up">
        
        {/* Main Glass Card */}
        <div className={`backdrop-blur-2xl rounded-3xl shadow-2xl border p-8 sm:p-10 relative overflow-hidden transition-all duration-300 ${
          isDarkMode 
            ? 'bg-slate-900/70 border-slate-700/60 shadow-indigo-950/20' 
            : 'bg-white/90 border-slate-200/80 shadow-slate-300/50'
        }`}>
          
          {/* Subtle Top Border Highlight */}
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-400" />

          {/* Header Brand */}
          <div className="flex flex-col items-center text-center mb-6">
            <div className="relative mb-4 group">
              <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-600 blur opacity-60 group-hover:opacity-100 transition duration-500" />
              <div className="relative w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center text-indigo-400 border border-slate-700/80 shadow-xl">
                <GraduationCap size={36} className="transform group-hover:scale-110 transition-transform duration-300" />
              </div>
            </div>

            <h1 className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
              EduPulse Portal
            </h1>
            <p className={`text-xs mt-1.5 font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              {isRegistering ? 'Account Registration & Admin Approval Request' : 'Student, Teacher & Administrator Access System'}
            </p>
          </div>

          {!isRegistering ? (
            <>
              {/* Quick Demo Fill Pills */}
              <div className={`mb-6 p-3 rounded-2xl border ${
                isDarkMode 
                  ? 'bg-slate-800/40 border-slate-700/50' 
                  : 'bg-slate-50 border-slate-200'
              }`}>
                <p className={`text-[11px] font-semibold uppercase tracking-wider text-center mb-2 ${
                  isDarkMode ? 'text-slate-400' : 'text-slate-500'
                }`}>
                  ⚡ Quick Demo Login Credentials
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleDemoFill('admin')}
                    className="px-2 py-2 bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-400 dark:text-indigo-300 border border-indigo-500/30 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1 transition-all active:scale-95"
                  >
                    <span>👑 Admin</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemoFill('teacher')}
                    className="px-2 py-2 bg-purple-500/15 hover:bg-purple-500/25 text-purple-600 dark:text-purple-300 border border-purple-500/30 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1 transition-all active:scale-95"
                  >
                    <span>🧑‍🏫 Teacher</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemoFill('student')}
                    className="px-2 py-2 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1 transition-all active:scale-95"
                  >
                    <span>🎓 Student</span>
                  </button>
                </div>
              </div>

              {/* Login Form */}
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${
                    isDarkMode ? 'text-slate-300' : 'text-slate-700'
                  }`}>
                    Username / Reg No
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <User className="h-4 w-4" />
                    </div>
                    <input
                      {...register('username')}
                      type="text"
                      placeholder="e.g. admin or 2026CSE001"
                      className={`w-full pl-10 pr-4 py-2.5 border rounded-xl outline-none transition-all text-sm font-medium ${
                        isDarkMode
                          ? 'bg-slate-800/60 border-slate-700/80 text-white placeholder-slate-500 focus:border-indigo-500'
                          : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-indigo-600 focus:bg-white'
                      } ${
                        errors.username ? 'border-rose-500/80 focus:ring-2 focus:ring-rose-500/30' : 'focus:ring-2 focus:ring-indigo-500/30'
                      }`}
                    />
                  </div>
                  {errors.username && <p className="mt-1 text-xs font-medium text-rose-400">{errors.username.message}</p>}
                </div>

                <div>
                  <label className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${
                    isDarkMode ? 'text-slate-300' : 'text-slate-700'
                  }`}>
                    Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock className="h-4 w-4" />
                    </div>
                    <input
                      {...register('password')}
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••••••"
                      className={`w-full pl-10 pr-10 py-2.5 border rounded-xl outline-none transition-all text-sm font-medium ${
                        isDarkMode
                          ? 'bg-slate-800/60 border-slate-700/80 text-white placeholder-slate-500 focus:border-indigo-500'
                          : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-indigo-600 focus:bg-white'
                      } ${
                        errors.password ? 'border-rose-500/80 focus:ring-2 focus:ring-rose-500/30' : 'focus:ring-2 focus:ring-indigo-500/30'
                      }`}
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-200 transition-colors focus:outline-none"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {errors.password && <p className="mt-1 text-xs font-medium text-rose-400">{errors.password.message}</p>}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full btn-primary py-3 mt-1 flex justify-center items-center gap-2 font-bold tracking-wide text-sm group"
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Sign In to Account</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={() => setIsRegistering(true)}
                  className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold underline underline-offset-4 transition-colors"
                >
                  Don't have an account? Register here for approval
                </button>
              </div>
            </>
          ) : (
            /* Registration Form */
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                  Register As
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRegRole('STUDENT')}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                      regRole === 'STUDENT'
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                        : 'bg-slate-800/60 text-slate-400 border-slate-700/80 hover:border-slate-600'
                    }`}
                  >
                    Student
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegRole('TEACHER')}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                      regRole === 'TEACHER'
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                        : 'bg-slate-800/60 text-slate-400 border-slate-700/80 hover:border-slate-600'
                    }`}
                  >
                    Teacher / Staff
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="h-4 w-4" />
                  </div>
                  <input
                    type="text"
                    placeholder="e.g. Alex Johnson"
                    value={regName}
                    onChange={e => setRegName(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-2 bg-slate-800/60 border border-slate-700/80 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                  Department
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Building className="h-4 w-4" />
                  </div>
                  <input
                    type="text"
                    placeholder="e.g. CSE"
                    value={regDept}
                    onChange={e => setRegDept(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-2 bg-slate-800/60 border border-slate-700/80 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                  Username / Reg No
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <UserPlus className="h-4 w-4" />
                  </div>
                  <input
                    type="text"
                    placeholder={regRole === 'STUDENT' ? "e.g. 2026CSE099" : "e.g. teacher_alex"}
                    value={regUsername}
                    onChange={e => setRegUsername(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-2 bg-slate-800/60 border border-slate-700/80 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                  Email (Optional)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="h-4 w-4" />
                  </div>
                  <input
                    type="email"
                    placeholder="e.g. alex@sms.edu"
                    value={regEmail}
                    onChange={e => setRegEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-slate-800/60 border border-slate-700/80 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="h-4 w-4" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••••••"
                    value={regPassword}
                    onChange={e => setRegPassword(e.target.value)}
                    required
                    className="w-full pl-10 pr-10 py-2 bg-slate-800/60 border border-slate-700/80 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 text-sm text-white"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-200"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full btn-primary py-2.5 mt-2 flex justify-center items-center gap-2 font-bold tracking-wide text-sm"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span>Submit Registration Request</span>
                )}
              </button>

              <div className="mt-3 text-center">
                <button
                  type="button"
                  onClick={() => setIsRegistering(false)}
                  className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold underline underline-offset-4 transition-colors"
                >
                  Already have an account? Sign In
                </button>
              </div>
            </form>
          )}

          {/* Quick Security Badge Footer */}
          <div className="mt-6 pt-5 border-t border-slate-800/80 flex items-center justify-center text-xs text-slate-500 gap-2 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Connected to Spring Boot API (JWT Secured)</span>
          </div>

        </div>
      </div>
    </div>
  );
};

