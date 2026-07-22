import { useState, useEffect } from 'react';
import { getAllAssessmentGrades, getDepartments } from '../../api/adminStudents';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { Search, GraduationCap, Building2, CheckCircle2, Clock, FileText, ExternalLink, Award, Sparkles, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

export const AdminAssessmentGrades = () => {
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [availableDepartments, setAvailableDepartments] = useState(['CSE', 'CSBS', 'ECE', 'EEE']);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [gradesData, deptsData] = await Promise.all([
          getAllAssessmentGrades().catch(() => []),
          getDepartments().catch(() => ['CSE', 'CSBS', 'ECE', 'EEE'])
        ]);
        setGrades(gradesData || []);
        if (deptsData && deptsData.length > 0) {
          setAvailableDepartments(deptsData);
        }
      } catch (error) {
        toast.error('Failed to load assessment grades');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const calculateGradeBadge = (marks, maxMarks) => {
    if (marks === null || marks === undefined || maxMarks === 0) return { grade: 'Pending', color: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400' };
    const pct = (marks / maxMarks) * 100;
    if (pct >= 90) return { grade: 'A+', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300' };
    if (pct >= 80) return { grade: 'A', color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border-emerald-200' };
    if (pct >= 70) return { grade: 'B+', color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 border-indigo-300' };
    if (pct >= 60) return { grade: 'B', color: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-300' };
    if (pct >= 50) return { grade: 'C', color: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-300' };
    return { grade: 'F', color: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border-rose-300' };
  };

  const filteredGrades = grades.filter(item => {
    const matchesDept = selectedDept === 'ALL' || item.department?.toUpperCase() === selectedDept.toUpperCase() ||
      (selectedDept === 'CSE' && item.department?.toLowerCase().includes('computer'));
    const matchesStatus = selectedStatus === 'ALL' || item.status === selectedStatus;
    const matchesSearch = !searchQuery || 
      item.studentName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.studentRegNo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.assessmentTitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.subjectName?.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesDept && matchesStatus && matchesSearch;
  });

  const gradedCount = filteredGrades.filter(g => g.status === 'GRADED').length;
  const submittedCount = filteredGrades.filter(g => g.status === 'SUBMITTED').length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900 via-violet-900 to-slate-900 p-6 sm:p-8 text-white shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Department Academic Overview</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Student Assessment Grades & Topics
            </h1>
            <p className="text-indigo-200/80 text-sm mt-1 max-w-xl">
              Inspect student marks, graded topics, submission files, and teacher feedback across all departments.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2.5 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 text-center">
              <span className="text-[11px] text-indigo-200 block font-semibold uppercase">Evaluated</span>
              <span className="text-xl font-bold text-white">{gradedCount} Graded</span>
            </div>
          </div>
        </div>
      </div>

      {/* Department Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setSelectedDept('ALL')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            selectedDept === 'ALL'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 border border-slate-200 dark:border-slate-700'
          }`}
        >
          🏛️ All Departments ({grades.length})
        </button>
        {availableDepartments.map(dept => {
          const count = grades.filter(g => g.department?.toUpperCase() === dept.toUpperCase() || (dept === 'CSE' && g.department?.toLowerCase().includes('computer'))).length;
          return (
            <button
              key={dept}
              onClick={() => setSelectedDept(dept)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                selectedDept === dept
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 border border-slate-200 dark:border-slate-700'
              }`}
            >
              📁 {dept} ({count})
            </button>
          );
        })}
      </div>

      {/* Controls Card */}
      <div className="card p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by Student, Reg No, Topic, or Subject..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field pl-10 pr-4 py-2 text-sm"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <Filter className="w-4 h-4 text-indigo-500" />
            <span>Status:</span>
          </div>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="input-field py-2 px-3 text-xs w-full sm:w-auto font-medium"
          >
            <option value="ALL">All Statuses</option>
            <option value="GRADED">Graded Only</option>
            <option value="SUBMITTED">Submitted (Pending Grade)</option>
            <option value="PENDING">Pending Submission</option>
          </select>
        </div>
      </div>

      {/* Grades Table Card */}
      <div className="card p-0 overflow-hidden shadow-sm">
        {loading ? (
          <LoadingSpinner />
        ) : filteredGrades.length === 0 ? (
          <div className="text-center py-16 px-4">
            <GraduationCap className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">No Assessment Grade Records Found</h3>
            <p className="text-slate-400 text-xs mt-1">Try adjusting department, status, or search filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-100/60 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 uppercase text-[11px] font-bold tracking-wider border-b border-slate-200 dark:border-slate-800">
                  <th className="px-6 py-4">Student</th>
                  <th className="px-6 py-4">Dept</th>
                  <th className="px-6 py-4">Assessment Topic</th>
                  <th className="px-6 py-4">Subject</th>
                  <th className="px-6 py-4">Marks Obtained</th>
                  <th className="px-6 py-4">Grade</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Feedback / Doc</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {filteredGrades.map((g) => {
                  const gradeInfo = calculateGradeBadge(g.marksObtained, g.maxMarks);
                  const pct = g.maxMarks > 0 ? Math.round((g.marksObtained / g.maxMarks) * 100) : 0;

                  return (
                    <tr key={g.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 text-white font-bold flex items-center justify-center text-xs shadow-sm">
                            {g.studentName?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 dark:text-slate-100 block">{g.studentName}</span>
                            <span className="text-[11px] font-mono text-slate-400">{g.studentRegNo}</span>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                          {g.department}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span className="font-semibold text-slate-800 dark:text-slate-200 block">{g.assessmentTitle}</span>
                        {g.dueDate && (
                          <span className="text-[11px] text-slate-400 block">Due: {new Date(g.dueDate).toLocaleDateString()}</span>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{g.subjectName}</span>
                      </td>

                      <td className="px-6 py-4">
                        {g.status === 'GRADED' ? (
                          <div>
                            <span className="font-extrabold text-slate-900 dark:text-slate-100">{g.marksObtained}</span>
                            <span className="text-xs text-slate-400 font-medium"> / {g.maxMarks}</span>
                            <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 ml-1.5">({pct}%)</span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 font-mono">—</span>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        {g.status === 'GRADED' ? (
                          <span className={`px-2.5 py-1 rounded-lg text-xs font-extrabold border ${gradeInfo.color}`}>
                            {gradeInfo.grade}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400 font-medium">—</span>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        {g.status === 'GRADED' ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-500" />
                            Graded
                          </span>
                        ) : g.status === 'SUBMITTED' ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                            <Clock className="w-3.5 h-3.5 mr-1 text-amber-500" />
                            Submitted
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                            Pending
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex flex-col items-end gap-1">
                          {g.submissionUrl && (
                            <a
                              href={g.submissionUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-semibold"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              {g.documentName || 'View Document'}
                              <ExternalLink className="w-3 h-3 ml-0.5" />
                            </a>
                          )}
                          {g.feedback ? (
                            <span className="text-[11px] text-slate-500 dark:text-slate-400 italic max-w-xs truncate" title={g.feedback}>
                              "{g.feedback}"
                            </span>
                          ) : (
                            <span className="text-[11px] text-slate-400">—</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
