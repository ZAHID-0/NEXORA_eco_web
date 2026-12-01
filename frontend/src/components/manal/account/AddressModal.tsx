import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { Address } from '../../../services/manal/authService';

interface AddressModalProps {
  isOpen: boolean;
  addressToEdit?: Address | null;
  onClose: () => void;
  onSave: (data: Omit<Address, 'id'>, id?: string) => Promise<void>;
}

export const AddressModal: React.FC<AddressModalProps> = ({
  isOpen,
  addressToEdit,
  onClose,
  onSave,
}) => {
  const [label, setLabel] = useState('Home');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('United States');
  const [isDefault, setIsDefault] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (addressToEdit) {
      setLabel(addressToEdit.label || 'Home');
      setStreet(addressToEdit.street || '');
      setCity(addressToEdit.city || '');
      setPostalCode(addressToEdit.postalCode || '');
      setCountry(addressToEdit.country || 'United States');
      setIsDefault(addressToEdit.isDefault || false);
    } else {
      setLabel('Home');
      setStreet('');
      setCity('');
      setPostalCode('');
      setCountry('United States');
      setIsDefault(false);
    }
  }, [addressToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    await onSave(
      {
        label,
        street,
        city,
        postalCode,
        country,
        isDefault,
      },
      addressToEdit?.id
    );
    setIsSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-gray-100">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">
            {addressToEdit ? 'Edit address' : 'Add new address'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4 text-xs">
          <div>
            <label className="text-gray-700 font-semibold block mb-1">
              Address label (e.g. Home, Studio, Work)
            </label>
            <div className="flex gap-2">
              {['Home', 'Studio', 'Work', 'Other'].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setLabel(item)}
                  className={`px-3 py-1.5 rounded-lg border font-medium transition cursor-pointer ${
                    label === item
                      ? 'border-primary bg-blue-50 text-primary font-bold'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-gray-700 font-semibold block mb-1">
              Street address
            </label>
            <input
              type="text"
              required
              placeholder="18 Wythe Avenue, Apt 4B"
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              className="w-full bg-white text-xs text-gray-900 px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-primary outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-gray-700 font-semibold block mb-1">
                City, State
              </label>
              <input
                type="text"
                required
                placeholder="Brooklyn, NY"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-white text-xs text-gray-900 px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-primary outline-none"
              />
            </div>
            <div>
              <label className="text-gray-700 font-semibold block mb-1">
                Postal code
              </label>
              <input
                type="text"
                required
                placeholder="11249"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="w-full bg-white text-xs text-gray-900 px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-primary outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-gray-700 font-semibold block mb-1">
              Country
            </label>
            <input
              type="text"
              required
              placeholder="United States"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full bg-white text-xs text-gray-900 px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-primary outline-none"
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="isDefaultAddr"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="rounded border-gray-300 text-primary focus:ring-primary"
            />
            <label htmlFor="isDefaultAddr" className="text-gray-700 font-medium cursor-pointer">
              Set as default address
            </label>
          </div>

          <div className="flex gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 px-4 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex-1 py-2.5 px-4 rounded-xl bg-primary hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'Save address'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddressModal;
