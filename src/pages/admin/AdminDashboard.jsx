import { useState, useEffect } from 'react';
import { LayoutDashboard, Users, BookOpen, Clock, TrendingUp, Sparkles } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    courses: 0,
    students: 0,
    activeAdmissions: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      const { count: courseCount } = await supabase.from('courses').select('*', { count: 'exact', head: true });
      const { count: studentCount } = await supabase.from('students').select('*', { count: 'exact', head: true });
      const { count: activeCount } = await supabase.from('courses').select('*', { count: 'exact', head: true }).eq('isOpen', true);
      
      setStats({
        courses: courseCount || 0,
        students: studentCount || 0,
        activeAdmissions: activeCount || 0
      });
      setIsLoading(false);
    };
    fetchStats();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Page Header */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-8">
        <div>
          <h1 className="text-3xl font-display font-black text-gray-900 tracking-tight">Admin <span className="text-smit-blue">Overview</span></h1>
          <p className="text-gray-500 text-sm mt-2 font-medium">Welcome back! Here's what's happening across the portal today.</p>
        </div>
        <div className="bg-smit-blue/5 px-4 py-2 rounded-2xl flex items-center gap-2 text-smit-blue">
          <Sparkles size={16} className="animate-pulse" />
          <span className="text-xs font-black uppercase tracking-widest">Portal Active</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          { label: 'Total Courses', value: stats.courses, icon: BookOpen, color: 'bg-smit-blue', light: 'bg-smit-blue/10', text: 'text-smit-blue' },
          { label: 'Registered Students', value: stats.students, icon: Users, color: 'bg-smit-navy', light: 'bg-smit-navy/10', text: 'text-smit-navy' },
          { label: 'Active Admissions', value: stats.activeAdmissions, icon: TrendingUp, color: 'bg-smit-green', light: 'bg-smit-green/10', text: 'text-smit-green' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all group overflow-hidden relative">
            <div className={`absolute top-0 right-0 w-24 h-24 ${stat.light} rounded-full -translate-y-12 translate-x-12 blur-2xl group-hover:scale-150 transition-transform`} />
            <div className="relative z-10 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2">{stat.label}</p>
                <h3 className="text-4xl font-display font-black text-gray-900">{isLoading ? '...' : stat.value}</h3>
              </div>
              <div className={`${stat.light} ${stat.text} w-14 h-14 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                <stat.icon size={24} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity Mockup */}
      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-8">
        <h2 className="font-display font-black text-xl text-gray-900 mb-6 flex items-center gap-3">
          <Clock size={20} className="text-smit-blue" /> System Activity
        </h2>
        <div className="space-y-6">
          {[
            { user: 'System', action: 'New Batch Enrollment Started', time: '2 hours ago' },
            { user: 'Smit Bot', action: 'Automated Database Backup Successful', time: '5 hours ago' },
            { user: 'Security', action: 'Admin Session Login detected', time: 'Just now' },
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-4 p-4 rounded-2xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
              <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400 font-bold text-xs">{(i+1).toString().padStart(2, '0')}</div>
              <div>
                <p className="text-sm font-bold text-gray-900">{item.action}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] font-bold text-smit-blue uppercase tracking-widest">{item.user}</span>
                  <span className="w-1 h-1 bg-gray-300 rounded-full" />
                  <span className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">{item.time}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
