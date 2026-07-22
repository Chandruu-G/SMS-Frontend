import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { createStudent, updateStudent, getDepartments } from '../../api/adminStudents';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { X, UserPlus, UserCheck, Sparkles, PlusCircle } from 'lucide-react';

const studentSchema = z.object({
  regNo: z.string().min(3, 'Registration number is required'),
  name: z.string().min(2, 'Name is required'),
  department: z.string().min(2, 'Department is required'),
  semester: z.number({ coerce: true }).min(1).max(8),
  phone: z.string().min(10, 'Valid phone required'),
  dob: z.string().min(1, 'Date of birth is required'),
  email: z.string().email('Invalid email format'),
  password: z.string().optional()
});

export const StudentFormModal = ({ isOpen, onClose, studentData, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [existingDepts, setExistingDepts] = useState([]);
  const [isCustomDept, setIsCustomDept] = useState(false);
  const isEditing = !!studentData;

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm({
    resolver: zodResolver(studentSchema),
    defaultValues: studentData || {}
  });

  const selectedDepartment = watch('department');

  useEffect(() => {
    if (isOpen) {
      getDepartments().then(depts => {
        setExistingDepts(depts || ['CSE', 'CSBS', 'ECE', 'EEE']);
      }).catch(() => {
        setExistingDepts(['CSE', 'CSBS', 'ECE', 'EEE']);
      });

      if (studentData) {
        reset({ ...studentData, password: '' });
        setIsCustomDept(false);
      } else {
        reset({ regNo: '', name: '', department: '', semester: 1, phone: '', dob: '', email: '', password: '' });
        setIsCustomDept(false);
      }
    }
  }, [isOpen, studentData, reset]);

  if (!isOpen) return null;

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      if (isEditing) {
        if (!data.password) delete data.password;
        await updateStudent(studentData.id, data);
        toast.success('Student updated successfully');
      } else {
        await createStudent(data);
        toast.success('Student created successfully');
      }
      onSuccess();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden my-8 border border-slate-200 dark:border-slate-800">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              {isEditing ? <UserCheck className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {isEditing ? 'Edit Student Details' : 'Add New Student'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Enter academic and contact information</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {/* Form Body */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            
            {/* Reg No */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">Registration Number</label>
              <input {...register('regNo')} className={`input-field ${errors.regNo ? 'border-rose-500' : ''}`} disabled={isEditing} placeholder="e.g. 2026CSE001" />
              {errors.regNo && <p className="mt-1 text-xs text-rose-500">{errors.regNo.message}</p>}
            </div>
            
            {/* Name */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
              <input {...register('name')} className={`input-field ${errors.name ? 'border-rose-500' : ''}`} placeholder="e.g. Alex Johnson" />
              {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name.message}</p>}
            </div>
            
            {/* Department */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">Department</label>
                <button
                  type="button"
                  onClick={() => {
                    setIsCustomDept(!isCustomDept);
                    setValue('department', '');
                  }}
                  className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                >
                  <PlusCircle className="w-3 h-3" />
                  <span>{isCustomDept ? "Select Existing" : "+ Enter New Department"}</span>
                </button>
              </div>

              {isCustomDept ? (
                <input
                  {...register('department')}
                  type="text"
                  placeholder="e.g. AI & Data Science (AIDS)"
                  className={`input-field ${errors.department ? 'border-rose-500' : ''}`}
                />
              ) : (
                <select
                  {...register('department')}
                  className={`input-field ${errors.department ? 'border-rose-500' : ''}`}
                >
                  <option value="">Select Department...</option>
                  {existingDepts.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              )}
              {errors.department && <p className="mt-1 text-xs text-rose-500">{errors.department.message}</p>}
            </div>
            
            {/* Semester */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">Semester (1 - 8)</label>
              <input type="number" {...register('semester')} className={`input-field ${errors.semester ? 'border-rose-500' : ''}`} placeholder="1" />
              {errors.semester && <p className="mt-1 text-xs text-rose-500">{errors.semester.message}</p>}
            </div>
            
            {/* Email */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
              <input type="email" {...register('email')} className={`input-field ${errors.email ? 'border-rose-500' : ''}`} disabled={isEditing} placeholder="student@university.edu" />
              {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>}
            </div>
            
            {/* Phone */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">Phone Number</label>
              <input {...register('phone')} className={`input-field ${errors.phone ? 'border-rose-500' : ''}`} placeholder="+1 555 019 2834" />
              {errors.phone && <p className="mt-1 text-xs text-rose-500">{errors.phone.message}</p>}
            </div>
            
            {/* DOB */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">Date of Birth</label>
              <input type="date" {...register('dob')} className={`input-field ${errors.dob ? 'border-rose-500' : ''}`} />
              {errors.dob && <p className="mt-1 text-xs text-rose-500">{errors.dob.message}</p>}
            </div>
            
            {/* Password (for new student) */}
            {!isEditing && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">Initial Password</label>
                <input type="password" {...register('password')} className={`input-field ${errors.password ? 'border-rose-500' : ''}`} placeholder="••••••••" />
                {errors.password && <p className="mt-1 text-xs text-rose-500">{errors.password.message}</p>}
              </div>
            )}
          </div>
          
          <div className="mt-8 flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={onClose} className="btn-secondary text-sm">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary text-sm min-w-[130px] flex justify-center items-center">
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : (isEditing ? 'Save Changes' : 'Create Student')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
