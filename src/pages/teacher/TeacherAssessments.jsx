import { useState, useEffect } from 'react';
import { getDepartmentAssessments, createAssessment, getAssessmentScores, gradeStudentAssessment, getDepartmentStudents } from '../../api/teacher';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { BookOpen, Plus, FileCheck, Award, Calendar, ShieldCheck, X, CheckCircle2, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';

export const TeacherAssessments = () => {
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Create Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [newMaxMarks, setNewMaxMarks] = useState(100);

  // Grade Modal State
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [isGradeOpen, setIsGradeOpen] = useState(false);
  const [deptStudents, setDeptStudents] = useState([]);
  const [scores, setScores] = useState([]);
  const [gradeLoading, setGradeLoading] = useState(false);

  // Grading Inputs State
  const [gradingStudentId, setGradingStudentId] = useState('');
  const [gradingMarks, setGradingMarks] = useState('');
  const [gradingFeedback, setGradingFeedback] = useState('');

  const fetchAssessments = async () => {
    try {
      setLoading(true);
      const data = await getDepartmentAssessments();
      setAssessments(data || []);
    } catch (error) {
      toast.error('Failed to load department assessments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssessments();
  }, []);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!newTitle || !newSubject || !newDueDate) {
      toast.error('Please fill in title, subject, and due date');
      return;
    }

    try {
      setCreateLoading(true);
      await createAssessment({
        title: newTitle,
        subjectName: newSubject,
        description: newDescription,
        dueDate: newDueDate,
        maxMarks: parseFloat(newMaxMarks) || 100
      });
      toast.success('Assessment created successfully!');
      setIsCreateOpen(false);
      setNewTitle('');
      setNewSubject('');
      setNewDescription('');
      setNewDueDate('');
      fetchAssessments();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create assessment');
    } finally {
      setCreateLoading(false);
    }
  };

  const openGradeModal = async (assessment) => {
    setSelectedAssessment(assessment);
    setIsGradeOpen(true);
    try {
      setGradeLoading(true);
      const [scoresData, studentsData] = await Promise.all([
        getAssessmentScores(assessment.id),
        getDepartmentStudents(0, 100)
      ]);
      setScores(scoresData || []);
      setDeptStudents(studentsData.content || []);
    } catch (error) {
      toast.error('Failed to load grading data');
    } finally {
      setGradeLoading(false);
    }
  };

  const handleGradeSubmit = async (e) => {
    e.preventDefault();
    if (!gradingStudentId || gradingMarks === '') {
      toast.error('Please select a student and enter marks');
      return;
    }

    try {
      setGradeLoading(true);
      await gradeStudentAssessment(selectedAssessment.id, {
        studentId: gradingStudentId,
        marksObtained: parseFloat(gradingMarks),
        feedback: gradingFeedback
      });
      toast.success('Student graded successfully!');
      setGradingMarks('');
      setGradingFeedback('');

      // Refresh scores
      const updatedScores = await getAssessmentScores(selectedAssessment.id);
      setScores(updatedScores);
      fetchAssessments();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Grading failed');
    } finally {
      setGradeLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Department Assessments</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-indigo-500" />
              <span>Confidential to Department</span>
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Create assignments and evaluate scores for your department students</p>
        </div>

        <button onClick={() => setIsCreateOpen(true)} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" />
          <span>New Assessment</span>
        </button>
      </div>

      {/* Main List */}
      {loading ? (
        <LoadingSpinner />
      ) : assessments.length === 0 ? (
        <div className="card text-center py-16 space-y-3">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">No Assessments Created Yet</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">Click "New Assessment" to create an assignment or exam for your department students.</p>
          <button onClick={() => setIsCreateOpen(true)} className="btn-primary inline-flex items-center gap-2 text-xs py-2 px-4 mt-2">
            <Plus className="w-3.5 h-3.5" />
            <span>Create First Assessment</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {assessments.map(a => (
            <div key={a.id} className="card p-6 flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-600 transition-all">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                      {a.subjectName}
                    </span>
                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100 mt-1.5">{a.title}</h3>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 shrink-0">
                    Max: {a.maxMarks} pts
                  </span>
                </div>

                {a.description && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{a.description}</p>
                )}

                <div className="flex items-center gap-4 text-xs text-slate-400 pt-1 font-medium">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> Due: {a.dueDate}
                  </span>
                  <span className="flex items-center gap-1 text-emerald-500 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {a.totalGraded || 0} Graded
                  </span>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-medium">By {a.teacherName} ({a.department})</span>
                <button
                  onClick={() => openGradeModal(a)}
                  className="btn-secondary text-xs px-3.5 py-2 flex items-center gap-1.5 hover:text-indigo-600"
                >
                  <Award className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Grade Students</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Create Assessment */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-500" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Create New Department Assessment</h3>
              </div>
              <button onClick={() => setIsCreateOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">Assessment Title</label>
                <input
                  type="text"
                  placeholder="e.g. Data Structures Assignment 1"
                  className="input-field"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">Subject Name</label>
                <input
                  type="text"
                  placeholder="e.g. Data Structures & Algorithms"
                  className="input-field"
                  value={newSubject}
                  onChange={e => setNewSubject(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">Due Date</label>
                  <input
                    type="date"
                    className="input-field"
                    value={newDueDate}
                    onChange={e => setNewDueDate(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">Maximum Marks</label>
                  <input
                    type="number"
                    className="input-field"
                    value={newMaxMarks}
                    onChange={e => setNewMaxMarks(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">Description / Instructions</label>
                <textarea
                  rows="3"
                  placeholder="Enter assignment topics or instructions..."
                  className="input-field py-2"
                  value={newDescription}
                  onChange={e => setNewDescription(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setIsCreateOpen(false)} className="btn-secondary text-xs">Cancel</button>
                <button type="submit" disabled={createLoading} className="btn-primary text-xs flex items-center justify-center min-w-[120px]">
                  {createLoading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Create Assessment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Grade Students */}
      {isGradeOpen && selectedAssessment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md overflow-y-auto animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-3xl overflow-hidden border border-slate-200 dark:border-slate-800 my-8">
            
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Grade Assessment: {selectedAssessment.title}</h3>
                <p className="text-xs text-slate-400">Subject: {selectedAssessment.subjectName} | Max Marks: {selectedAssessment.maxMarks} pts</p>
              </div>
              <button onClick={() => setIsGradeOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-6 space-y-6">
              
              {/* Grade Input Form */}
              <form onSubmit={handleGradeSubmit} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Record / Update Student Score</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Select Student</label>
                    <select
                      value={gradingStudentId}
                      onChange={e => setGradingStudentId(e.target.value)}
                      className="input-field text-xs"
                      required
                    >
                      <option value="">Choose Student...</option>
                      {deptStudents.map(s => (
                        <option key={s.id} value={s.id}>{s.regNo} - {s.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Marks Obtained</label>
                    <input
                      type="number"
                      step="0.5"
                      max={selectedAssessment.maxMarks}
                      placeholder={`Max ${selectedAssessment.maxMarks}`}
                      className="input-field text-xs"
                      value={gradingMarks}
                      onChange={e => setGradingMarks(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Feedback / Remarks</label>
                    <input
                      type="text"
                      placeholder="e.g. Excellent work!"
                      className="input-field text-xs"
                      value={gradingFeedback}
                      onChange={e => setGradingFeedback(e.target.value)}
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button type="submit" disabled={gradeLoading} className="btn-primary text-xs py-2 px-4 flex items-center justify-center">
                    {gradeLoading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Save Score'}
                  </button>
                </div>
              </form>

              {/* Submissions & Graded Students List */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Student Submissions ({scores.length})</h4>
                {scores.length === 0 ? (
                  <div className="text-center py-6 text-xs text-slate-400">No submissions found.</div>
                ) : (
                  <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-2xl">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold uppercase">
                        <tr>
                          <th className="px-4 py-3">Reg No</th>
                          <th className="px-4 py-3">Student Name</th>
                          <th className="px-4 py-3">Submission</th>
                          <th className="px-4 py-3">Score</th>
                          <th className="px-4 py-3">Feedback</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {scores.map(s => (
                          <tr key={s.id}>
                            <td className="px-4 py-3 font-mono font-bold">{s.studentRegNo}</td>
                            <td className="px-4 py-3 font-semibold">
                              {s.studentName}
                              {s.status === 'LATE_SUBMISSION' && (
                                <span className="ml-2 px-1.5 py-0.5 rounded text-[9px] font-bold bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300 uppercase tracking-wider">Late</span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              {s.submissionUrl ? (
                                <a href={s.submissionUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-500 hover:underline inline-flex items-center gap-1">
                                  <FileCheck className="w-3.5 h-3.5" />
                                  <span className="truncate max-w-[120px]">{s.documentName || 'View Work'}</span>
                                </a>
                              ) : (
                                <span className="text-slate-400 italic">Not Submitted</span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              {s.status === 'GRADED' ? (
                                <span className="px-2 py-0.5 rounded font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-400">
                                  {s.marksObtained} / {s.maxMarks}
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-400">
                                  Pending
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-slate-500">{s.feedback || '-'}</td>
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
      )}

    </div>
  );
};
