import { useState, useEffect } from 'react';
import { getStudents, searchStudents, deleteStudent, getDepartments, getAnalytics } from '../../api/adminStudents';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { StudentFormModal } from './StudentForm';
import { ManageMarksModal } from './ManageMarksModal';
import { ManageAttendanceModal } from './ManageAttendanceModal';
import { Search, Plus, Edit2, Trash2, ChevronLeft, ChevronRight, FileText, Calendar, X, Users, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';

export const StudentList = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [availableDepartments, setAvailableDepartments] = useState([]);
  const [deptCounts, setDeptCounts] = useState({});
  const [totalStudentsCount, setTotalStudentsCount] = useState(0);
  
  // Department Filter & Search State
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Pagination State
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  
  // Marks Modal State
  const [isMarksModalOpen, setIsMarksModalOpen] = useState(false);
  const [selectedStudentForMarks, setSelectedStudentForMarks] = useState(null);
  
  // Attendance Modal State
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const [selectedStudentForAttendance, setSelectedStudentForAttendance] = useState(null);
  
  const fetchDeptList = async () => {
    try {
      const [depts, stats] = await Promise.all([
        getDepartments(),
        getAnalytics().catch(() => null)
      ]);
      setAvailableDepartments(depts || []);
      if (stats) {
        setDeptCounts(stats.studentsByDepartment || {});
        setTotalStudentsCount(stats.totalStudents || 0);
      }
    } catch (error) {
      console.error('Failed to load dynamic departments');
    }
  };

  useEffect(() => {
    fetchDeptList();
  }, []);
  
  const fetchStudents = async (currentPage = page) => {
    try {
      setLoading(true);
      const data = await getStudents(currentPage);
      setStudents(data.content || []);
      setTotalPages(data.totalPages || 0);
    } catch (error) {
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchQuery || selectedDept !== 'ALL') {
      const delayDebounceFn = setTimeout(async () => {
        try {
          setLoading(true);
          const deptFilter = selectedDept === 'ALL' ? '' : selectedDept;
          const data = await searchStudents(searchQuery, deptFilter);
          setStudents(data.content || data || []);
          setTotalPages(data.totalPages || 1);
        } catch (error) {
          toast.error('Search failed');
        } finally {
          setLoading(false);
        }
      }, 300);

      return () => clearTimeout(delayDebounceFn);
    } else {
      fetchStudents(page);
    }
  }, [searchQuery, selectedDept, page]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this student record?')) {
      try {
        await deleteStudent(id);
        toast.success('Student deleted successfully');
        fetchStudents();
      } catch (error) {
        toast.error('Failed to delete student');
      }
    }
  };

  const handleAdd = () => {
    setEditingStudent(null);
    setIsModalOpen(true);
  };

  const handleEdit = (student) => {
    setEditingStudent(student);
    setIsModalOpen(true);
  };

  const handleManageMarks = (student) => {
    setSelectedStudentForMarks(student);
    setIsMarksModalOpen(true);
  };

  const handleManageAttendance = (student) => {
    setSelectedStudentForAttendance(student);
    setIsAttendanceModalOpen(true);
  };

  const getDeptColor = (dept) => {
    const d = dept?.toUpperCase() || '';
    if (d.includes('CSE') || d.includes('COMPUTER')) return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800';
    if (d.includes('CSBS') || d.includes('BUSINESS')) return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800';
    if (d.includes('ECE') || d.includes('ELECTRONIC')) return 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-400 border-sky-200 dark:border-sky-800';
    if (d.includes('EEE') || d.includes('ELECTRICAL')) return 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400 border-amber-200 dark:border-amber-800';
    if (d.includes('MECH')) return 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-400 border-rose-200 dark:border-rose-800';
    return 'bg-violet-100 text-violet-800 dark:bg-violet-950/60 dark:text-violet-400 border-violet-200 dark:border-violet-800';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Students Directory</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Manage student profiles, marks, and attendance records by department</p>
        </div>
        <button onClick={handleAdd} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" />
          <span>Add New Student</span>
        </button>
      </div>

      {/* Department Quick Menu Pill Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-1 flex items-center gap-1">
          <span>Departments:</span>
        </span>
        
        {/* All Departments Pill */}
        <button
          onClick={() => { setSelectedDept('ALL'); setPage(0); }}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all shadow-xs whitespace-nowrap ${
            selectedDept === 'ALL'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25 scale-[1.02]'
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700/80 hover:bg-slate-100 dark:hover:bg-slate-700'
          }`}
        >
          <span>🎓</span>
          <span>All Departments</span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
            selectedDept === 'ALL' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
          }`}>
            {totalStudentsCount}
          </span>
        </button>

        {/* Dynamic Department Pills */}
        {availableDepartments.map((dept) => {
          const isActive = selectedDept === dept;
          const count = deptCounts[dept] || 0;
          return (
            <button
              key={dept}
              onClick={() => {
                setSelectedDept(dept);
                setPage(0);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all shadow-xs whitespace-nowrap ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25 scale-[1.02]'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700/80 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <span>🏛️</span>
              <span>{dept}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                isActive ? 'bg-white/20 text-white' : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Table Card */}
      <div className="card p-0 overflow-hidden shadow-sm">
        
        {/* Search & Filter Controls */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-3 w-full sm:max-w-xl">
            {/* Dynamic Department Dropdown Menu Option */}
            <select
              value={selectedDept}
              onChange={(e) => {
                setSelectedDept(e.target.value);
                setPage(0);
              }}
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs rounded-xl px-3 py-2.5 outline-none font-semibold focus:ring-2 focus:ring-indigo-500/30"
            >
              <option value="ALL">🏛️ All Departments</option>
              {availableDepartments.map(dept => (
                <option key={dept} value={dept}>📁 {dept}</option>
              ))}
            </select>

            {/* Text Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input 
                type="text" 
                placeholder="Search by Reg No, Name, or Department..."
                className="input-field pl-10 pr-10 py-2 text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-emerald-500" />
            <span>Showing {students.length} student(s)</span>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-100/60 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 uppercase text-[11px] font-bold tracking-wider border-b border-slate-200 dark:border-slate-800">
                  <th className="px-6 py-4">Reg No</th>
                  <th className="px-6 py-4">Student Name</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4">Semester</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {students.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-12 text-center text-slate-400 dark:text-slate-500 font-medium">
                      No students found matching your criteria.
                    </td>
                  </tr>
                ) : (
                  students.map(student => (
                    <tr key={student.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                      
                      {/* Reg No */}
                      <td className="px-6 py-4 font-bold text-slate-900 dark:text-slate-100 font-mono text-xs">
                        {student.regNo}
                      </td>

                      {/* Name with Avatar */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 text-white font-bold flex items-center justify-center text-xs shadow-sm">
                            {student.name?.charAt(0).toUpperCase() || 'S'}
                          </div>
                          <div>
                            <span className="font-semibold text-slate-800 dark:text-slate-200 block">{student.name}</span>
                            <span className="text-[11px] text-slate-400 dark:text-slate-500 block">{student.email || 'No email'}</span>
                          </div>
                        </div>
                      </td>

                      {/* Department */}
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${getDeptColor(student.department)}`}>
                          {student.department}
                        </span>
                      </td>

                      {/* Semester */}
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          Sem {student.semester}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button 
                            onClick={() => handleManageAttendance(student)} 
                            className="p-2 text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-xl transition-colors" 
                            title="Manage Attendance"
                          >
                            <Calendar className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleManageMarks(student)} 
                            className="p-2 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-xl transition-colors" 
                            title="Manage Marks"
                          >
                            <FileText className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleEdit(student)} 
                            className="p-2 text-slate-500 dark:text-slate-400 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-950/40 rounded-xl transition-colors" 
                            title="Edit Student"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDelete(student.id)} 
                            className="p-2 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors" 
                            title="Delete Student"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!searchQuery && totalPages > 1 && (
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Page <span className="font-bold text-slate-800 dark:text-slate-200">{page + 1}</span> of <span className="font-bold text-slate-800 dark:text-slate-200">{totalPages}</span>
            </span>
            <div className="flex space-x-2">
              <button 
                onClick={() => setPage(p => Math.max(0, p - 1))}
                disabled={page === 0}
                className="btn-secondary px-3 py-1.5 text-xs flex items-center disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4 mr-1" /> Prev
              </button>
              <button 
                onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                disabled={page === totalPages - 1}
                className="btn-secondary px-3 py-1.5 text-xs flex items-center disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next <ChevronRight className="w-4 h-4 ml-1" />
              </button>
            </div>
          </div>
        )}
      </div>

      <StudentFormModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        studentData={editingStudent} 
        onSuccess={() => { fetchStudents(); fetchDeptList(); }} 
      />

      <ManageMarksModal
        isOpen={isMarksModalOpen}
        onClose={() => setIsMarksModalOpen(false)}
        student={selectedStudentForMarks}
      />

      <ManageAttendanceModal
        isOpen={isAttendanceModalOpen}
        onClose={() => setIsAttendanceModalOpen(false)}
        student={selectedStudentForAttendance}
      />
    </div>
  );
};
