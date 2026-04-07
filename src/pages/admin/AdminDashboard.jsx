import { useState, useEffect } from 'react';
import { BookOpen, Users, FileText, FileCheck, TrendingUp, CheckCircle, Clock, XCircle, ArrowUpRight } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalStudents: 0,
    pendingLeaves: 0,
    pendingApplications: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [coursesRes, studentsRes, leavesRes, appsRes] = await Promise.all([
          supabase.from('courses').select('id'),
          supabase.from('students').select('id'),
          supabase.from('leaves').select('id').eq('status', 'Pending'),
          supabase.from('course_applications').select('id').eq('status', 'Pending'),
        ]);

        setStats({
          totalCourses: coursesRes.data?.length || 0,
          totalStudents: studentsRes.data?.length || 0,
          pendingLeaves: leavesRes.data?.length || 0,
          pendingApplications: appsRes.data?.length || 0,
        });
      } catch (err) {
        console.error('Error fetching stats:', err);
      }
      setIsLoading(false);
    };
    fetchStats();
  }, []);

  const statCards = [
    { label: 'Total Courses', value: stats.totalCourses, icon: BookOpen, color: 'from-blue-500 to-blue-600', shadow: 'shadow-blue-500/25', link: '/admin/courses' },
    { label: 'Total Students', value: stats.totalStudents, icon: Users, color: 'from-green-500 to-green-600', shadow: 'shadow-green-500/25', link: '/admin/students' },
    { label: 'Pending Leaves', value: stats.pendingLeaves, icon: Clock, color: 'from-orange-500 to-orange-600', shadow: 'shadow-orange-500/25', link: '/admin/leaves' },
    { label: 'Pending Applications', value: stats.pendingApplications, icon: FileText, color: 'from-purple-500 to-purple-600', shadow: 'shadow-purple-500/25', link: '/admin/applications' },
  ];

  const recentActivity = [
    { action: 'New student registered', time: '2 minutes ago', icon: Users, color: 'text-green-500' },
    { action: 'Leave request submitted', time: '15 minutes ago', icon: FileText, color: 'text-orange-500' },
    { action: 'Course application received', time: '1 hour ago', icon: BookOpen, color: 'text-blue-500' },
    { action: 'Leave approved by admin', time: '2 hours ago', icon: CheckCircle, color: 'text-green-500' },
    { action: 'New course added', time: '3 hours ago', icon: BookOpen, color: 'text-purple-500' },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-display font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back! Here's what's happening with your portal.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Link key={i} to={stat.link} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 group hover:-translate-y-1">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center text-white shadow-lg ${stat.shadow}`}>
                  <Icon size={24} />
                </div>
                <ArrowUpRight size={20} className="text-gray-300 group-hover:text-smit-blue transition-colors" />
              </div>
              <div className="text-3xl font-display font-black text-gray-900 mb-1">{isLoading ? '...' : stat.value}</div>
              <div className="text-sm text-gray-500 font-medium">{stat.label}</div>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-display font-bold text-gray-900 mb-6">Quick Actions</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Add Course', icon: BookOpen, link: '/admin/courses', color: 'from-blue-500 to-blue-600' },
              { label: 'Add Student', icon: Users, link: '/admin/students', color: 'from-green-500 to-green-600' },
              { label: 'View Leaves', icon: FileText, link: '/admin/leaves', color: 'from-orange-500 to-orange-600' },
              { label: 'Applications', icon: FileCheck, link: '/admin/applications', color: 'from-purple-500 to-purple-600' },
            ].map((action, i) => {
              const Icon = action.icon;
              return (
                <Link key={i} to={action.link} className="flex flex-col items-center gap-3 p-4 rounded-xl border border-gray-100 hover:border-smit-blue/30 hover:shadow-lg transition-all duration-300 group">
                  <div className={`w-12 h-12 bg-gradient-to-br ${action.color} rounded-xl flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform`}>
                    <Icon size={22} />
                  </div>
                  <span className="text-xs font-semibold text-gray-600 group-hover:text-smit-blue transition-colors">{action.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-display font-bold text-gray-900 mb-6">Recent Activity</h2>
          <div className="space-y-4">
            {recentActivity.map((activity, i) => {
              const Icon = activity.icon;
              return (
                <div key={i} className="flex items-start gap-3 pb-4 border-b border-gray-50 last:border-0 last:pb-0">
                  <div className={`w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center ${activity.color} shrink-0`}>
                    <Icon size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900 truncate">{activity.action}</div>
                    <div className="text-xs text-gray-400 mt-0.5">{activity.time}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
