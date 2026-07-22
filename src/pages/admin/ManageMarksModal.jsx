import { useState, useEffect, useCallback } from 'react';
import { getStudentMarks, addStudentMark, deleteStudentMark } from '../../api/adminStudents';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import toast from 'react-hot-toast';
import { X, Trash2, Plus, FileText } from 'lucide-react';
import { LoadingSpinner } from '../../components/LoadingSpinner';

const markSchema = z.object({
  semester: z.number({ coerce: true }).min(1).max(8),
  subjectName: z.string().min(2, 'Subject name is required'),
  marksObtained: z.number({ coerce: true }).min(0),
  totalMarks: z.number({ coerce: true }).min(1),
  grade: z.string().min(1, 'Grade is required')
}).refine(data => data.marksObtained <= data.totalMarks, {
  message: "Marks obtained cannot exceed total marks",
  path: ["marksObtained"]
});

export const ManageMarksModal = ({ isOpen, onClose, student }) => {
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(markSchema),
    defaultValues: { semester: student?.semester || 1, subjectName: '', marksObtained: '', totalMarks: 100, grade: '' }
  });

  const fetchMarks = useCallback(async () => {
    if (!student) return;
    try {
      setLoading(true);
      const data = await getStudentMarks(student.id);
      setMarks(data);
    } catch (error) {
      toast.error('Failed to load marks');
    } finally {
      setLoading(false);
    }
  }, [student]);

  useEffect(() => {
    if (isOpen) {
      fetchMarks();
      setShowAddForm(false);
      reset({ semester: student?.semester || 1, subjectName: '', marksObtained: '', totalMarks: 100, grade: '' });
    }
  }, [isOpen, student, fetchMarks, reset]);

  if (!isOpen || !student) return null;

  const onSubmit = async (data) => {
    try {
      setAdding(true);
      await addStudentMark(student.id, data);
      toast.success('Mark added successfully');
      reset({ semester: student?.semester || 1, subjectName: '', marksObtained: '', totalMarks: 100, grade: '' });
      setShowAddForm(false);
      fetchMarks();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to add mark');
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (markId) => {
    if (window.confirm('Are you sure you want to delete this mark entry?')) {
      try {
        await deleteStudentMark(markId);
        toast.success('Mark deleted');
        fetchMarks();
      } catch (error) {
        toast.error('Failed to delete mark');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-3xl overflow-hidden my-8 flex flex-col max-h-[90vh] border dark:border-slate-700">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700 shrink-0">
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Manage Marks</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{student.name} ({student.regNo})</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto flex-1">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-slate-700 dark:text-slate-200">Academic Records</h3>
            {!showAddForm && (
              <button onClick={() => setShowAddForm(true)} className="btn-secondary text-sm py-1.5 px-3 flex items-center">
                <Plus className="w-4 h-4 mr-1" /> Add Record
              </button>
            )}
          </div>

          {showAddForm && (
            <div className="mb-6 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
              <h4 className="text-sm font-semibold mb-3 text-slate-700 dark:text-slate-200">New Mark Entry</h4>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
                  <div className="md:col-span-1">
                    <label className="block text-xs font-medium text-slate-700 mb-1">Semester</label>
                    <input type="number" {...register('semester')} className={`input-field py-1.5 text-sm ${errors.semester ? 'border-red-500' : ''}`} />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">Subject</label>
                    <input type="text" {...register('subjectName')} className={`input-field py-1.5 text-sm ${errors.subjectName ? 'border-red-500' : ''}`} placeholder="e.g. Mathematics" />
                  </div>
                  <div className="md:col-span-1">
                    <label className="block text-xs font-medium text-slate-700 mb-1">Marks</label>
                    <input type="number" step="0.1" {...register('marksObtained')} className={`input-field py-1.5 text-sm ${errors.marksObtained ? 'border-red-500' : ''}`} />
                  </div>
                  <div className="md:col-span-1">
                    <label className="block text-xs font-medium text-slate-700 mb-1">Total</label>
                    <input type="number" step="0.1" {...register('totalMarks')} className={`input-field py-1.5 text-sm ${errors.totalMarks ? 'border-red-500' : ''}`} />
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                  <div className="w-full sm:w-auto">
                    <label className="block text-xs font-medium text-slate-700 mb-1">Grade</label>
                    <input type="text" {...register('grade')} className={`input-field py-1.5 text-sm w-full sm:w-32 ${errors.grade ? 'border-red-500' : ''}`} placeholder="e.g. A+" />
                  </div>
                  
                  <div className="flex space-x-2 w-full sm:w-auto justify-end">
                    <button type="button" onClick={() => setShowAddForm(false)} className="btn-secondary py-1.5 px-3 text-sm">Cancel</button>
                    <button type="submit" disabled={adding} className="btn-primary py-1.5 px-4 text-sm flex items-center justify-center min-w-[80px]">
                      {adding ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : 'Save'}
                    </button>
                  </div>
                </div>
                
                {Object.keys(errors).length > 0 && (
                  <p className="text-xs text-red-500">Please fix the validation errors before saving.</p>
                )}
              </form>
            </div>
          )}

          {loading ? (
            <LoadingSpinner />
          ) : marks.length === 0 ? (
            <div className="text-center py-10 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 border-dashed">
              <FileText className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-slate-500 dark:text-slate-400">No marks recorded for this student.</p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl">
              <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="px-4 py-3">Sem</th>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3">Marks</th>
                    <th className="px-4 py-3">Grade</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {marks.sort((a, b) => b.semester - a.semester).map((mark) => (
                    <tr key={mark.id} className="border-b border-slate-100 dark:border-slate-700/50 last:border-0 hover:bg-slate-50/50 dark:hover:bg-slate-700/50">
                      <td className="px-4 py-3">{mark.semester}</td>
                      <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">{mark.subjectName || mark.subject_name || mark.subject || 'Unknown Subject'}</td>
                      <td className="px-4 py-3">{mark.marksObtained} / {mark.totalMarks}</td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center justify-center px-2 py-1 rounded text-xs font-bold bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-400 min-w-[2rem]">
                          {mark.grade}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => handleDelete(mark.id)} className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4" />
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
  );
};
