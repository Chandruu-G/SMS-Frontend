import { useState, useEffect } from 'react';
import { getStudentDepartmentAssessments, getMyAssessmentScores, submitStudentAssessment } from '../../api/teacher';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { BookOpen, Calendar, Award, CheckCircle2, ShieldCheck, Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';

export const StudentAssessments = () => {
  const [assessments, setAssessments] = useState([]);
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);

  // Upload Modal State
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [submissionUrl, setSubmissionUrl] = useState('');
  const [documentName, setDocumentName] = useState('');
  const [submissionNotes, setSubmissionNotes] = useState('');
  const [uploading, setUploading] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [assData, scoreData] = await Promise.all([
        getStudentDepartmentAssessments(),
        getMyAssessmentScores()
      ]);
      setAssessments(assData || []);
      setScores(scoreData || []);
    } catch (error) {
      toast.error('Failed to load department assessments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!submissionUrl) {
      toast.error('Submission URL is required');
      return;
    }

    try {
      setUploading(true);
      await submitStudentAssessment(selectedAssessment.id, {
        submissionUrl,
        documentName,
        submissionNotes
      });
      toast.success('Assessment submitted successfully!');
      setIsUploadOpen(false);
      setSubmissionUrl('');
      setDocumentName('');
      setSubmissionNotes('');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to submit assessment');
    } finally {
      setUploading(false);
    }
  };

  const getScoreForAssessment = (assessmentId) => {
    return scores.find(s => s.assessmentId === assessmentId);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">My Department Assessments</h1>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
            Confidential to Department
          </span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">View assignments, due dates, and grade feedback from your department staff</p>
      </div>

      {/* Assessments List */}
      {loading ? (
        <LoadingSpinner />
      ) : assessments.length === 0 ? (
        <div className="card text-center py-16 space-y-3">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">No Active Assessments</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">There are currently no assignments or assessments published in your department.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {assessments.map(a => {
            const myScore = getScoreForAssessment(a.id);
            return (
              <div key={a.id} className="card p-6 flex flex-col justify-between space-y-4 hover:border-slate-300 dark:hover:border-slate-600 transition-all">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-block px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-800">
                        {a.subjectName}
                      </span>
                      <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100 mt-1.5">{a.title}</h3>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shrink-0">
                      Max: {a.maxMarks} pts
                    </span>
                  </div>

                  {a.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">{a.description}</p>
                  )}

                  <div className="flex items-center gap-4 text-xs text-slate-400 pt-1 font-medium">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> Due Date: {a.dueDate}
                    </span>
                    <span>By {a.teacherName}</span>
                  </div>
                </div>

                {/* Score / Grade Box */}
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Evaluation Status</span>
                    {myScore ? (
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                        {myScore.status === 'GRADED' ? (
                          <>Feedback: <span className="font-semibold text-slate-800 dark:text-slate-100">{myScore.feedback || 'No remarks'}</span></>
                        ) : (
                          <span className="text-amber-500">Submitted - Pending Evaluation</span>
                        )}
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-amber-500">Not Submitted</span>
                    )}
                  </div>

                  {myScore && myScore.status === 'GRADED' ? (
                    <span className="px-3 py-1.5 rounded-xl text-sm font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                      {myScore.marksObtained} / {myScore.maxMarks}
                    </span>
                  ) : (
                    <button
                      onClick={() => {
                        setSelectedAssessment(a);
                        setSubmissionUrl(myScore?.submissionUrl || '');
                        setDocumentName(myScore?.documentName || '');
                        setSubmissionNotes(myScore?.submissionNotes || '');
                        setIsUploadOpen(true);
                      }}
                      className="btn-primary text-xs px-3 py-1.5 flex items-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{myScore ? 'Resubmit' : 'Upload Work'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Upload Modal */}
      {isUploadOpen && selectedAssessment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Upload className="w-5 h-5 text-indigo-500" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Upload Assessment</h3>
              </div>
              <button onClick={() => setIsUploadOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleUploadSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">Assessment Title</label>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 p-2 rounded-lg">
                  {selectedAssessment.title}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">Document URL / Link</label>
                <input
                  type="url"
                  placeholder="e.g. Google Drive link, GitHub repo, etc."
                  className="input-field"
                  value={submissionUrl}
                  onChange={e => setSubmissionUrl(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">Document Name (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Final Project Report"
                  className="input-field"
                  value={documentName}
                  onChange={e => setDocumentName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">Submission Notes (Optional)</label>
                <textarea
                  rows="3"
                  placeholder="Any notes for the teacher..."
                  className="input-field py-2"
                  value={submissionNotes}
                  onChange={e => setSubmissionNotes(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setIsUploadOpen(false)} className="btn-secondary text-xs">Cancel</button>
                <button type="submit" disabled={uploading} className="btn-primary text-xs flex items-center justify-center min-w-[120px]">
                  {uploading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Submit Work'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
