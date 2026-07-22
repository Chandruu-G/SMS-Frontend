import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { createTeacher, updateTeacher } from '../../api/adminTeachers';
import { getDepartments } from '../../api/adminStudents';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { X, UserPlus, UserCheck, Sparkles, Wand2 } from 'lucide-react';

const teacherSchema = z.object({
  name: z.string().min(2, 'Full name is required'),
  username: z.string().min(3, 'Username must follow Name@Number format (e.g. Rameshkumar@23)'),
  email: z.string().email('Invalid email address'),
  department: z.string().min(1, 'Department is required'),
  designation: z.string().optional(),
  phone: z.string().optional()
});

export const TeacherFormModal = ({ isOpen, onClose, teacherData, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [depts, setDepts] = useState(['CSE', 'CSBS', 'ECE', 'EEE']);
  const isEditing = !!teacherData;

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm({
    resolver: zodResolver(teacherSchema),
    defaultValues: teacherData || {}
  });

  const watchName = watch('name');

  useEffect(() => {
    if (isOpen) {
      getDepartments().then(data => {
        if (data && data.length > 0) setDepts(data);
      }).catch(() => {});

      if (teacherData) {
        reset(teacherData);
      } else {
        reset({ name: '', username: '', email: '', department: 'CSE', designation: 'Assistant Professor', phone: '' });
      }
    }
  }, [isOpen, teacherData, reset]);

  if (!isOpen) return null;

  const handleGenerateUsername = () => {
    if (!watchName) {
      toast.error('Enter teacher name first');
      return;
    }
    const cleanName = watchName.replace(/[^a-zA-Z]/g, '');
    const formattedName = cleanName.charAt(0).toUpperCase() + cleanName.slice(1).toLowerCase();
    const randomNum = Math.floor(Math.random() * 90) + 10;
    const generated = `${formattedName}@${randomNum}`;
    setValue('username', generated);
    if (!watch('email')) {
      setValue('email', `${formattedName.toLowerCase()}.${randomNum}@sms.edu`);
    }
    toast.success(`Generated username: ${generated}`);
  };

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      if (isEditing) {
        await updateTeacher(teacherData.id, data);
        toast.success('Teacher updated successfully');
      } else {
        await createTeacher(data);
        toast.success('Teacher account created successfully');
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
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 dark:border-slate-800">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              {isEditing ? <UserCheck className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {isEditing ? 'Edit Teacher Details' : 'Add New Teacher'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Handover access for department staff</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {/* Form Body */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          
          {/* Full Name */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
            <input {...register('name')} className={`input-field ${errors.name ? 'border-rose-500' : ''}`} placeholder="e.g. Dr. Ramesh Kumar" />
            {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name.message}</p>}
          </div>

          {/* Username */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Username (Name@Number format)
              </label>
              {!isEditing && (
                <button
                  type="button"
                  onClick={handleGenerateUsername}
                  className="text-[11px] font-semibold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1"
                >
                  <Wand2 className="w-3 h-3" />
                  <span>Auto Generate</span>
                </button>
              )}
            </div>
            <input 
              {...register('username')} 
              disabled={isEditing}
              className={`input-field ${errors.username ? 'border-rose-500' : ''}`} 
              placeholder="e.g. Rameshkumar@23" 
            />
            {errors.username && <p className="mt-1 text-xs text-rose-500">{errors.username.message}</p>}
          </div>

          {/* Department */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">Assigned Department</label>
            <select {...register('department')} className={`input-field ${errors.department ? 'border-rose-500' : ''}`}>
              {depts.map(d => (
                <option key={d} value={d}>{d} Department Staff</option>
              ))}
            </select>
            {errors.department && <p className="mt-1 text-xs text-rose-500">{errors.department.message}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
            <input type="email" {...register('email')} className={`input-field ${errors.email ? 'border-rose-500' : ''}`} placeholder="teacher@sms.edu" />
            {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">Designation</label>
              <input {...register('designation')} className="input-field" placeholder="e.g. Professor" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">Phone Number</label>
              <input {...register('phone')} className="input-field" placeholder="+1 555 0192" />
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={onClose} className="btn-secondary text-sm">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary text-sm min-w-[130px] flex justify-center items-center">
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : (isEditing ? 'Save Changes' : 'Create Teacher')}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
