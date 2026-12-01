import React, { useState } from 'react';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import { authService } from '../../../services/manal/authService';

export const SecurityCard: React.FC = () => {
  const user = authService.getCurrentUser();
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    const result = !user
      ? { success: false, error: 'No saved account is available.' }
      : user.password && user.password !== currentPassword
        ? { success: false, error: 'Current password is incorrect.' }
        : authService.updatePassword(user.id, newPassword)
          ? { success: true }
          : { success: false, error: 'Failed to update password.' };
    setIsSubmitting(false);

    if (result.success) {
      toast.success('Password updated successfully!');
      setIsPasswordModalOpen(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      setError(result.error || 'Failed to update password.');
    }
  };

  return (
    <>
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-xs">
        <div className="mb-5">
          <h3 className="text-base font-bold text-gray-900">Account security</h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Manage how you access Nexora.
          </p>
        </div>

        <div className="space-y-4">
          {/* Password Row */}
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <div>
              <p className="text-xs font-semibold text-gray-900">Password</p>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Last updated 4 months ago
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsPasswordModalOpen(true)}
              className="border border-gray-200 hover:border-gray-300 text-gray-700 text-xs font-semibold px-3 py-1.5 rounded-xl transition cursor-pointer"
            >
              Update
            </button>
          </div>

          {/* Email Verified Row */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-900">Email verified</p>
              <p className="text-[11px] text-gray-400 mt-0.5">
                {user?.email || 'avery.morgan@email.com'}
              </p>
            </div>
            <span className="bg-emerald-50 text-emerald-600 font-semibold text-xs px-2.5 py-0.5 rounded-full border border-emerald-100">
              Verified
            </span>
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-gray-100">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-base font-bold text-gray-900">
                Update password
              </h3>
              <button
                type="button"
                onClick={() => setIsPasswordModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handlePasswordSubmit} className="space-y-3 mt-4 text-xs">
              {error && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px]">
                  {error}
                </div>
              )}

              <div>
                <label className="text-gray-700 font-semibold block mb-1">
                  Current password
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full bg-white px-3 py-2 rounded-xl border border-gray-200 focus:border-primary outline-none"
                />
              </div>

              <div>
                <label className="text-gray-700 font-semibold block mb-1">
                  New password (8+ characters)
                </label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-white px-3 py-2 rounded-xl border border-gray-200 focus:border-primary outline-none"
                />
              </div>

              <div>
                <label className="text-gray-700 font-semibold block mb-1">
                  Confirm new password
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-white px-3 py-2 rounded-xl border border-gray-200 focus:border-primary outline-none"
                />
              </div>

              <div className="flex gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(false)}
                  className="flex-1 py-2 px-3 rounded-xl border border-gray-200 font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-2 px-3 rounded-xl bg-primary hover:bg-blue-700 text-white font-semibold transition cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default SecurityCard;
