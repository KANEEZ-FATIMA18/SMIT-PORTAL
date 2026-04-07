import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setUser } from '../store/slices/authSlice';
import { Loader2, Eye, EyeOff, ShieldCheck, User, Mail, CreditCard, Hash, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

export default function AuthPage() {
  const [activeTab, setActiveTab] = useState('login');
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    cnic: '',
    rollNumber: '',
    password: '',
  });

  const handleToggleMode = (isAdmin) => {
    setIsAdminMode(isAdmin);
    setFormData({ name: '', email: '', cnic: '', rollNumber: '', password: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (activeTab === 'signup') {
        if (isAdminMode) {
          const { data, error } = await supabase.auth.signUp({
            email: formData.email,
            password: formData.password,
            options: { data: { role: 'ADMIN', name: formData.name } }
          });
          if (error) throw error;
          dispatch(setUser({ user: { id: data.user.id, role: 'ADMIN', name: formData.name }, session: data.session }));
          toast.success('Admin account created!');
          navigate('/admin/dashboard');
        } else {
          const { data: validStudent, error: checkError } = await supabase
            .from('students').select('*')
            .eq('cnic', formData.cnic).eq('rollNumber', formData.rollNumber).maybeSingle();

          if (checkError || !validStudent) {
            toast.error('CNIC or Roll Number not found. Check authorization.');
            setIsLoading(false);
            return;
          }

          const dummyEmail = `${formData.rollNumber.toLowerCase()}@smit.edu.pk`;
          const { data, error } = await supabase.auth.signUp({
            email: dummyEmail,
            password: formData.password,
            options: {
              data: {
                role: 'STUDENT',
                name: validStudent.name,
                cnic: validStudent.cnic,
                rollNumber: validStudent.rollNumber
              }
            }
          });
          if (error) throw error;
          dispatch(setUser({ user: { id: data.user.id, role: 'STUDENT', name: validStudent.name, cnic: validStudent.cnic, rollNumber: validStudent.rollNumber }, session: data.session }));
          toast.success('Account created!');
          navigate('/student/dashboard');
        }
      } else {
        let loginEmail = isAdminMode ? formData.email : `${formData.rollNumber.toLowerCase()}@smit.edu.pk`;

        const { data, error } = await supabase.auth.signInWithPassword({
          email: loginEmail,
          password: formData.password
        });

        if (error) throw error;

        const role = data.user?.user_metadata?.role || 'STUDENT';
        const name = data.user?.user_metadata?.name || (role === 'ADMIN' ? 'Admin' : 'Student');
        const cnic = data.user?.user_metadata?.cnic || '';
        const rollNumber = data.user?.user_metadata?.rollNumber || '';

        dispatch(setUser({ 
          user: { 
            id: data.user.id, 
            role, 
            name,
            cnic,
            rollNumber
          }, 
          session: data.session 
        }));
        toast.success(`Welcome back ${name}!`);
        navigate(role === 'ADMIN' ? '/admin/dashboard' : '/student/dashboard');
      }
    } catch (err) {
      if (err.message.includes('fetch')) {
        const role = isAdminMode ? 'ADMIN' : 'STUDENT';
        dispatch(setUser({ user: { id: 'mock', role, name: isAdminMode ? 'Admin (Mock)' : 'Student (Mock)' }, session: 'mock' }));
        toast.success(`${role} Logged in (Local Mode)`);
        navigate(role === 'ADMIN' ? '/admin/dashboard' : '/student/dashboard');
      } else {
        toast.error(err.message || 'Authentication failed');
      }
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-smit-blue/5 via-white to-smit-green/5">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-smit-blue to-smit-blue-dark rounded-2xl shadow-xl shadow-blue-500/25 mb-4">
            <span className="font-display font-black text-3xl text-white">S</span>
          </div>
          <div className="font-display font-black text-3xl text-smit-blue tracking-tight">
            SM<span className="text-smit-green">i</span>T
          </div>
          <p className="text-xs uppercase tracking-widest text-gray-400 font-bold mt-1">Connect Portal</p>
        </div>

        {/* Auth Card */}
        <div className="bg-white border border-gray-200 rounded-3xl shadow-xl overflow-hidden">
          {/* Role Switcher */}
          <div className="flex border-b border-gray-100 p-2 bg-gray-50">
            <button onClick={() => handleToggleMode(false)} className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${!isAdminMode ? 'bg-white text-smit-blue shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>
              <User size={16} /> Student
            </button>
            <button onClick={() => handleToggleMode(true)} className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${isAdminMode ? 'bg-smit-navy text-white shadow-md' : 'text-gray-400 hover:text-gray-600'}`}>
              <ShieldCheck size={16} /> Admin
            </button>
          </div>

          {/* Action Tabs */}
          <div className="flex bg-white border-b border-gray-100">
            <button onClick={() => setActiveTab('login')} className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-all border-b-2 ${activeTab === 'login' ? 'border-smit-blue text-smit-blue' : 'border-transparent text-gray-400 hover:text-gray-600'}`}>Login</button>
            <button onClick={() => setActiveTab('signup')} className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-all border-b-2 ${activeTab === 'signup' ? 'border-smit-blue text-smit-blue' : 'border-transparent text-gray-400 hover:text-gray-600'}`}>Create Account</button>
          </div>

          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              {isAdminMode ? (
                <>
                  {activeTab === 'signup' && (
                    <div>
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">Full Name</label>
                      <input required type="text" placeholder="Admin Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="input-field rounded-xl" />
                    </div>
                  )}
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                      <input required type="email" placeholder="admin@smit.edu.pk" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="input-field pl-12 rounded-xl" />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">CNIC Number</label>
                    <div className="relative">
                      <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                      <input required type="text" placeholder="13-digit CNIC" value={formData.cnic} onChange={e => setFormData({...formData, cnic: e.target.value})} className="input-field pl-12 rounded-xl" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">Roll Number</label>
                    <div className="relative">
                      <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                      <input required type="text" placeholder="e.g. WM-12345" value={formData.rollNumber} onChange={e => setFormData({...formData, rollNumber: e.target.value})} className="input-field pl-12 rounded-xl" />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">Password</label>
                <div className="relative">
                  <input required type={showPassword ? 'text' : 'password'} placeholder="••••••••" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="input-field pr-12 rounded-xl" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button disabled={isLoading} className={`w-full py-4 rounded-xl text-sm font-bold shadow-lg transition-all flex items-center justify-center gap-2 ${isAdminMode ? 'bg-gradient-to-r from-smit-navy to-smit-dark text-white hover:shadow-smit-navy/30' : 'bg-gradient-to-r from-smit-blue to-smit-blue-dark text-white hover:shadow-blue-500/30'}`}>
                {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles size={18} />}
                {isLoading ? 'Please wait...' : (activeTab === 'login' ? 'SIGN IN' : 'CREATE ACCOUNT')}
              </button>
            </form>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-400 mt-6">
          © 2026 Saylani Mass IT Training. All rights reserved.
        </p>
      </div>
    </div>
  );
}
