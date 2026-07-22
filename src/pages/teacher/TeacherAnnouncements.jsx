import { useState, useEffect } from 'react';
import { getTeacherProfile } from '../../api/teacher';
import { getAllAnnouncements, createAnnouncement, deleteAnnouncement } from '../../api/announcements';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { Megaphone, Plus, Trash2, ShieldCheck, X, Send } from 'lucide-react';
import toast from 'react-hot-toast';

export const TeacherAnnouncements = () => {
  const [profile, setProfile] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [isOpen, setIsOpen] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [profData, annData] = await Promise.all([
        getTeacherProfile(),
        getAllAnnouncements()
      ]);
      setProfile(profData);
      // Filter announcements relevant to this teacher's department
      const filtered = (annData || []).filter(a => a.targetAudience === 'ALL' || a.targetAudience === profData.department);
      setAnnouncements(filtered);
    } catch (error) {
      toast.error('Failed to load announcements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!title || !content) {
      toast.error('Please enter title and content');
      return;
    }

    try {
      setCreateLoading(true);
      await createAnnouncement({
        title,
        content,
        targetAudience: profile.department,
        postedBy: `${profile.name} (${profile.department} Staff)`
      });
      toast.success(`Announcement broadcasted to ${profile.department} students!`);
      setIsOpen(false);
      setTitle('');
      setContent('');
      fetchData();
    } catch (error) {
      toast.error('Failed to publish announcement');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this department announcement?')) {
      try {
        await deleteAnnouncement(id);
        toast.success('Announcement removed');
        fetchData();
      } catch (error) {
        toast.error('Failed to delete announcement');
      }
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Department Announcements</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
              {profile?.department || 'Department'} Staff Broadcast
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Post circulars and important updates directly to {profile?.department} students</p>
        </div>

        <button onClick={() => setIsOpen(true)} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" />
          <span>New Department Announcement</span>
        </button>
      </div>

      {/* Announcements List */}
      {loading ? (
        <LoadingSpinner />
      ) : announcements.length === 0 ? (
        <div className="card text-center py-16 space-y-3">
          <Megaphone className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">No Announcements Published</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">Click "New Department Announcement" to broadcast updates to your department students.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {announcements.map(a => (
            <div key={a.id} className="card p-6 space-y-3 hover:border-slate-300 dark:hover:border-slate-600 transition-all">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                      a.targetAudience === 'ALL' 
                        ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' 
                        : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800'
                    }`}>
                      Target: {a.targetAudience}
                    </span>
                    <span className="text-xs text-slate-400">• By {a.postedBy || 'Staff'}</span>
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100 mt-1">{a.title}</h3>
                </div>
                <button onClick={() => handleDelete(a.id)} className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">{a.content}</p>

              <div className="text-[11px] text-slate-400 font-medium pt-2 border-t border-slate-100 dark:border-slate-800">
                Posted on: {a.createdAt ? new Date(a.createdAt).toLocaleString() : 'Just now'}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: New Announcement */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-indigo-500" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Broadcast to {profile?.department}</h3>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">Announcement Title</label>
                <input
                  type="text"
                  placeholder="e.g. Lab Class Schedule Update"
                  className="input-field"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">Message Content</label>
                <textarea
                  rows="4"
                  placeholder="Type the message to send to all students in your department..."
                  className="input-field py-2.5"
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  required
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setIsOpen(false)} className="btn-secondary text-xs">Cancel</button>
                <button type="submit" disabled={createLoading} className="btn-primary text-xs flex items-center justify-center min-w-[120px]">
                  {createLoading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Publish Announcement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
