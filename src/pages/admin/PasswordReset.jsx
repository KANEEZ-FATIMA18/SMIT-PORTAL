import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Key, Eye, EyeOff, Loader2, ShieldCheck, CheckCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import toast from 'react-hot-toast';

export default function PasswordReset() {
  const { user } = useSelector(state => state.auth);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const [formData, setFormData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setIsSuccess(false);

    if (formData.newPassword !== formData.confirmPassword) {
      toast.error('New passwords do not match!');
      setIsLoading(false);
      return;
    }

    if (formData.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters long!');
      setIsLoading(false);
      return;
    }

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user?.email || '',
        password: formData.oldPassword
      });

      if (signInError) {
        toast.error('Current password is incorrect!');
        setIsLoading(false);
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password: formData.newPassword
      });

      if (updateError) throw updateError;

      setIsSuccess(true);
      toast.success('Password changed successfully!');
      setFormData({ oldPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => setIsSuccess(false), 3000);
    } catch (err) {
      toast.error(err.message || 'Failed to change password');
    }

    setIsLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900">Password Reset</h1>
        <p className="text-gray-500 text-sm mt-1">Change your account password securely</p>
      </div>

      {/* Password Reset Form */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden max-w-2xl">
        <div className="p-8">
          {/* Security Badge */}
          <div className="flex items-center gap-4 mb-8 bg-gradient-to-r from-smit-blue/5 to-smit-green/5 p-5 rounded-xl border border-smit-blue/10">
            <div className="w-14 h-14 bg-gradient-to-br from-smit-blue to-smit-blue-dark rounded-xl flex items-center justify-center text-white shadow-lg">
              <ShieldCheck size={28} />
            </div>
            <div>
              <h3 className="font-display font-bold text-gray-900">Secure Password Change</h3>
              <p className="text-sm text-gray-500 mt-0.5">Your password is encrypted and stored securely</p>
            </div>
          </div>

          {isSuccess && (
            <div className="flex items-center gap-3 bg-green-50 border border-green-200 p-4 rounded-xl mb-6">
              <CheckCircle className="text-green-600" size={20} />
              <span className="text-green-700 font-medium text-sm">Password changed successfully! You can now login with your new password.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Old Password */}
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-2">Current Password *</label>
              <div className="relative">
                <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  required
                  type={showOldPassword ? 'text' : 'password'}
                  value={formData.oldPassword}
                  onChange={e => setFormData({ ...formData, oldPassword: e.target.value })}
                  className="input-field pl-12 pr-12 rounded-xl"
                  placeholder="Enter your current password"
                />
                <button
                  type="button"
                  onClick={() => setShowOldPassword(!showOldPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showOldPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* New Password */}
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-2">New Password *</label>
              <div className="relative">
                <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  required
                  type={showNewPassword ? 'text' : 'password'}
                  value={formData.newPassword}
                  onChange={e => setFormData({ ...formData, newPassword: e.target.value })}
                  className="input-field pl-12 pr-12 rounded-xl"
                  placeholder="Enter new password (min 6 characters)"
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Confirm New Password */}
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-2">Confirm New Password *</label>
              <div className="relative">
                <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  required
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className="input-field pl-12 pr-12 rounded-xl"
                  placeholder="Re-enter new password"
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Password Requirements */}
            <div className="bg-gray-50 border border-gray-100 rounded-xl p-5">
              <h4 className="text-sm font-bold text-gray-700 mb-3">Password Requirements:</h4>
              <ul className="text-sm text-gray-500 space-y-2">
                <li className="flex items-center gap-3">
                  <span className={`w-2 h-2 rounded-full ${formData.newPassword.length >= 6 ? 'bg-green-500' : 'bg-gray-300'}`} />
                  Minimum 6 characters
                </li>
                <li className="flex items-center gap-3">
                  <span className={`w-2 h-2 rounded-full ${formData.newPassword === formData.confirmPassword && formData.newPassword.length > 0 ? 'bg-green-500' : 'bg-gray-300'}`} />
                  Passwords must match
                </li>
              </ul>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end pt-4 border-t border-gray-100">
              <button
                type="submit"
                disabled={isLoading}
                className="bg-gradient-to-r from-smit-blue to-smit-blue-dark text-white px-8 py-3 rounded-xl text-sm font-bold flex items-center gap-2 hover:shadow-lg hover:shadow-blue-500/25 transition-all disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="animate-spin" size={18} /> : <Key size={18} />}
                {isLoading ? 'Changing Password...' : 'Change Password'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
