import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, BookOpen, Users, FileText, LayoutDashboard, Menu, X, ArrowLeft, Bell, Search, ShieldCheck, Key, FileCheck, ChevronLeft, ChevronRight } from 'lucide-react';
import { Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/slices/authSlice';

export default function AdminLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { user } = useSelector(state => state.auth);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Courses', path: '/admin/courses', icon: BookOpen },
    { name: 'Applications', path: '/admin/applications', icon: FileCheck },
    { name: 'Students', path: '/admin/students', icon: Users },
    { name: 'Leave Requests', path: '/admin/leaves', icon: FileText },
    { name: 'Admin Management', path: '/admin/admins', icon: ShieldCheck },
    { name: 'Password Reset', path: '/admin/password-reset', icon: Key },
  ];

  const closeSidebar = () => setIsSidebarOpen(false);
  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  return (
    <div className="min-h-screen flex bg-gray-50 relative">
      {/* Mobile Sidebar Backdrop */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:sticky top-0 left-0 h-screen bg-gradient-to-b from-smit-navy to-smit-dark flex flex-col shadow-2xl z-50 transition-all duration-300 ${
        isSidebarOpen ? 'w-72' : 'w-20'
      } ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        
        {/* Logo Section */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          {isSidebarOpen ? (
            <Link to="/" className="flex flex-col" onClick={closeSidebar}>
              <span className="font-display font-black text-2xl text-white tracking-tight leading-none">
                SM<span className="text-smit-green">i</span>T
              </span>
              <span className="text-[9px] font-bold text-white/50 tracking-widest mt-1 uppercase">Admin Portal</span>
            </Link>
          ) : (
            <Link to="/" className="flex items-center justify-center w-10 h-10 bg-white/10 rounded-xl" onClick={closeSidebar}>
              <span className="font-display font-black text-lg text-white">S</span>
            </Link>
          )}
          <button className="lg:hidden p-2 text-white/50 hover:text-white" onClick={closeSidebar}>
            <X size={20} />
          </button>
        </div>

        {/* Toggle Button (Desktop) */}
        <button 
          onClick={toggleSidebar}
          className="hidden lg:flex absolute -right-3 top-20 w-6 h-6 bg-smit-blue rounded-full items-center justify-center text-white shadow-lg hover:bg-smit-blue-dark transition-colors z-10"
        >
          {isSidebarOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
        </button>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={closeSidebar}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  isActive
                    ? 'bg-gradient-to-r from-smit-blue to-smit-blue-dark text-white shadow-lg shadow-blue-500/25'
                    : 'text-white/60 hover:bg-white/10 hover:text-white'
                } ${!isSidebarOpen ? 'justify-center' : ''}`}
                title={!isSidebarOpen ? item.name : ''}
              >
                <Icon size={20} className="shrink-0" />
                {isSidebarOpen && <span>{item.name}</span>}
                {isActive && isSidebarOpen && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white" />}
              </Link>
            );
          })}
        </nav>

        {/* Footer Actions */}
        <div className="p-4 border-t border-white/10 space-y-2">
          <Link to="/" className={`flex items-center gap-3 px-4 py-3 rounded-xl text-white/50 hover:bg-white/10 hover:text-white font-medium text-xs uppercase tracking-wider transition-colors ${!isSidebarOpen ? 'justify-center' : ''}`}>
            <ArrowLeft size={18} className="shrink-0" />
            {isSidebarOpen && <span>Back to Site</span>}
          </Link>
          <button onClick={handleLogout} className={`flex items-center gap-3 px-4 py-3 w-full rounded-xl hover:bg-red-500/20 text-red-400 hover:text-red-300 font-medium text-sm transition-all ${!isSidebarOpen ? 'justify-center' : ''}`}>
            <LogOut size={18} className="shrink-0" />
            {isSidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0 shadow-sm">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="hidden lg:flex p-2 text-gray-400 hover:text-smit-blue transition-colors">
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span className="font-medium text-gray-900 capitalize">{location.pathname.split('/').pop()?.replace('-', ' ') || 'Dashboard'}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative p-2 text-gray-400 hover:text-smit-blue transition-colors">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
              <div className="text-right hidden sm:block">
                <div className="text-sm font-semibold text-gray-900">{user?.name || 'Admin'}</div>
                <div className="text-[10px] font-bold text-smit-green uppercase tracking-wider">Super Admin</div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-smit-blue to-smit-blue-dark flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-blue-500/25">
                {user?.name?.charAt(0).toUpperCase() || 'A'}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-300">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
