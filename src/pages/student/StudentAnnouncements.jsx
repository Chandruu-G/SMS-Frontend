import { useState, useEffect } from 'react';
import { getStudentAnnouncements } from '../../api/announcements';
import { Megaphone } from 'lucide-react';
import toast from 'react-hot-toast';

export const StudentAnnouncements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const data = await getStudentAnnouncements();
      setAnnouncements(data);
    } catch (error) {
      toast.error('Failed to load announcements');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center p-8">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold dark:text-slate-100">Announcements</h1>
        <p className="text-slate-500 dark:text-slate-400">Important updates and notices</p>
      </div>

      <div className="space-y-4">
        {announcements.map((announcement) => (
          <div key={announcement.id} className="card p-6 flex flex-col sm:flex-row gap-4 border-l-4 border-l-primary dark:border-l-indigo-500">
            <div className="flex-shrink-0 mt-1">
              <div className="w-12 h-12 rounded-full bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-primary dark:text-indigo-400">
                <Megaphone className="h-6 w-6" />
              </div>
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start mb-1">
                <h3 className="text-lg font-bold dark:text-slate-100">{announcement.title}</h3>
                <span className="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap ml-4">
                  {new Date(announcement.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center gap-2 mb-3">
                <span className="inline-block text-xs font-semibold px-2 py-0.5 bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-400 rounded border border-indigo-200 dark:border-indigo-800">
                  Target: {announcement.targetAudience === 'ALL' ? 'Everyone' : announcement.targetAudience + ' Department'}
                </span>
                <span className="text-xs font-medium text-slate-400">
                  By {announcement.postedBy || 'Staff'}
                </span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 text-sm whitespace-pre-wrap">
                {announcement.content}
              </p>
            </div>
          </div>
        ))}
        
        {announcements.length === 0 && (
          <div className="py-12 text-center text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
            No new announcements
          </div>
        )}
      </div>
    </div>
  );
};
