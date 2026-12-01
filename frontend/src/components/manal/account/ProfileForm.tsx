import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../../contexts/manal/AuthContext';

export const ProfileForm: React.FC = () => {
  const { user, updateProfile } = useAuth();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
      const parts = (user.name || '').split(' ');
      setFirstName(parts[0] || '');
      setLastName(parts.slice(1).join(' ') || '');
      setEmail(user.email || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
    const success = await updateProfile({
      name: fullName,
      email: email.trim(),
      phone: phone.trim(),
    });
    setIsSaving(false);

    if (success) {
      toast.success('Profile details updated successfully!');
    } else {
      toast.error('Failed to update profile.');
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-xs">
      <div className="mb-5">
        <h3 className="text-base font-bold text-gray-900">Profile information</h3>
        <p className="text-xs text-gray-500 mt-0.5">
          The details associated with your account.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-700">First name</label>
            <input
              type="text"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Avery"
              className="w-full bg-white text-xs sm:text-sm text-gray-900 px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary/20 outline-none transition"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-700">Last name</label>
            <input
              type="text"
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Morgan"
              className="w-full bg-white text-xs sm:text-sm text-gray-900 px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary/20 outline-none transition"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-700">Email address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="avery.morgan@email.com"
              className="w-full bg-white text-xs sm:text-sm text-gray-900 px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary/20 outline-none transition"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-700">Phone number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (917) 555-0148"
              className="w-full bg-white text-xs sm:text-sm text-gray-900 px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary/20 outline-none transition"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="bg-primary hover:bg-blue-700 text-white text-xs font-semibold px-5 py-2.5 rounded-xl transition shadow-xs cursor-pointer active:scale-95 disabled:opacity-50"
          >
            {isSaving ? 'Saving changes...' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfileForm;
