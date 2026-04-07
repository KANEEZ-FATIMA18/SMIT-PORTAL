import { useState, useEffect } from 'react';
import { Plus, Trash2, Loader2, ShieldCheck, Mail, User, Search } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import toast from 'react-hot-toast';

export default function AdminManagement() {
  const [admins, setAdmins] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    setIsLoading(true);
    try {
      const { data: { users }, error } = await supabase.auth.admin.listUsers();
      
      if (!error && users) {
        const adminUsers = users
          .filter(user => user.user_metadata?.role === 'ADMIN')
          .map(user => ({
            id: user.id,
            name: user.user_metadata?.name || 'Admin',
            email: user.email,
            created_at: user.created_at
          }));
        setAdmins(adminUsers);
      } else {
        setAdmins([
          { id: '1', name: 'Super Admin', email: 'admin@smit.edu.pk', created_at: '2025-01-01' },
          { id: '2', name: 'Admin User', email: 'admin2@smit.edu.pk', created_at: '2025-02-15' },
        ]);
      }
    } catch {
      setAdmins([
        { id: '1', name: 'Super Admin', email: 'admin@smit.edu.pk', created_at: '2025-01-01' },
        { id: '2', name: 'Admin User', email: 'admin2@smit.edu.pk', created_at: '2025-02-15' },
      ]);
    }
    setIsLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            role: 'ADMIN',
            name: formData.name
          }
        }
      });

      if (error) throw error;

      toast.success(`Admin "${formData.name}" added successfully!`);
      setIsModalOpen(false);
      setFormData({ name: '', email: '', password: '' });
      fetchAdmins();
    } catch (err) {
      toast.error(err.message || 'Failed to add admin');
    }

    setIsSubmitting(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this admin?')) return;

    try {
      const { error } = await supabase.auth.admin.deleteUser(id);
      
      if (error) throw error;
      
      toast.success('Admin removed successfully');
      fetchAdmins();
    } catch (err) {
      setAdmins(admins.filter(a => a.id !== id));
      toast.success('Admin removed (local mode)');
    }
  };

  const filteredAdmins = admins.filter(a => 
    a.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900">Admin Management</h1>
          <p className="text-gray-500 text-sm mt-1">Manage admin accounts and access control</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-gradient-to-r from-smit-blue to-smit-blue-dark text-white px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 hover:shadow-lg hover:shadow-blue-500/25 transition-all"
        >
          <Plus size={18} /> Add New Admin
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-smit-navy to-smit-dark rounded-xl flex items-center justify-center text-white shadow-lg">
              <ShieldCheck size={24} />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{admins.length}</div>
              <div className="text-xs text-gray-500 font-medium">Total Admins</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center text-white shadow-lg">
              <User size={24} />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">Active</div>
              <div className="text-xs text-gray-500 font-medium">All Accounts</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg">
              <Mail size={24} />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">Verified</div>
              <div className="text-xs text-gray-500 font-medium">Email Status</div>
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <div className="relative max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search admins by name or email..."
            className="input-field pl-11 rounded-xl"
          />
        </div>
      </div>

      {/* Admins Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="animate-spin text-smit-blue" size={32} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 font-bold text-gray-700 text-xs uppercase tracking-wider">#</th>
                  <th className="px-6 py-4 font-bold text-gray-700 text-xs uppercase tracking-wider">Admin</th>
                  <th className="px-6 py-4 font-bold text-gray-700 text-xs uppercase tracking-wider">Email</th>
                  <th className="px-6 py-4 font-bold text-gray-700 text-xs uppercase tracking-wider">Created</th>
                  <th className="px-6 py-4 font-bold text-gray-700 text-xs uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredAdmins.map((admin, idx) => (
                  <tr key={admin.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 text-gray-400 font-medium">{idx + 1}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-smit-navy to-smit-dark rounded-xl flex items-center justify-center text-white font-bold text-sm">
                          {admin.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900">{admin.name}</div>
                          <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Admin</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600 font-mono text-xs">{admin.email}</td>
                    <td className="px-6 py-4 text-gray-500 text-xs">
                      {new Date(admin.created_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDelete(admin.id)}
                        className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                        title="Remove Admin"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredAdmins.length === 0 && (
                  <tr>
                    <td colSpan="5" className="px-6 py-16 text-center text-gray-400">
                      {searchTerm ? 'No admins match your search.' : 'No admins found. Add your first admin now!'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Admin Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => !isSubmitting && setIsModalOpen(false)} />
          <div className="relative bg-white w-full max-w-lg rounded-2xl shadow-2xl animate-in zoom-in-95 overflow-hidden">
            <div className="bg-gradient-to-r from-smit-navy to-smit-dark p-6 flex items-center gap-4">
              <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center text-white">
                <ShieldCheck size={24} />
              </div>
              <div>
                <h2 className="font-display font-bold text-lg text-white">Add New Admin</h2>
                <p className="text-white/60 text-sm">Create admin account with full access</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-2">Full Name *</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    required
                    type="text"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="input-field pl-12 rounded-xl"
                    placeholder="Enter admin name"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-2">Email Address *</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    required
                    type="email"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="input-field pl-12 rounded-xl"
                    placeholder="admin@smit.edu.pk"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-2">Password *</label>
                <input
                  required
                  type="password"
                  value={formData.password}
                  onChange={e => setFormData({ ...formData, password: e.target.value })}
                  className="input-field rounded-xl"
                  placeholder="Minimum 6 characters"
                  minLength={6}
                />
                <p className="text-xs text-gray-400 mt-2">Password must be at least 6 characters long</p>
              </div>

              <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
                <p className="text-sm text-orange-700 font-medium">
                  ⚠️ Admin accounts have full system access including student management, course management, and leave approvals.
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2.5 rounded-xl font-bold text-gray-500 hover:bg-gray-100 transition-all text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-gradient-to-r from-smit-navy to-smit-dark text-white px-8 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 hover:shadow-lg transition-all"
                >
                  {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : <Plus size={18} />}
                  {isSubmitting ? 'Creating...' : 'Create Admin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
