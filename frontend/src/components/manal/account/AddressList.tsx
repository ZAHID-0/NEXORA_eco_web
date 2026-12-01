import React, { useState } from 'react';
import { Plus, Check, Edit2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { authService, type Address } from '../../../services/manal/authService';
import AddressModal from './AddressModal';

export const AddressList: React.FC = () => {
  const [user, setUser] = useState(() => authService.getCurrentUser());
  const addresses = user?.addresses || [];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [addressToEdit, setAddressToEdit] = useState<Address | null>(null);

  const handleOpenAdd = () => {
    setAddressToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (addr: Address) => {
    setAddressToEdit(addr);
    setIsModalOpen(true);
  };

  const handleSave = async (data: Omit<Address, 'id'>, id?: string) => {
    if (!user) return;
    if (id) {
      const ok = authService.updateAddress(user.id, id, data);
      if (ok) toast.success('Address updated!');
    } else {
      const added = authService.addAddress(user.id, data);
      if (added) toast.success('Address added!');
    }
    setUser(authService.getCurrentUser());
  };

  const handleDelete = async (id: string) => {
    if (!user) return;
    if (confirm('Are you sure you want to delete this address?')) {
      const ok = authService.deleteAddress(user.id, id);
      if (ok) toast.success('Address deleted.');
      setUser(authService.getCurrentUser());
    }
  };

  const handleSetDefault = async (id: string) => {
    if (!user) return;
    const ok = authService.setDefaultAddress(user.id, id);
    if (ok) toast.success('Default address updated!');
    setUser(authService.getCurrentUser());
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-xs mt-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="text-base font-bold text-gray-900">Saved addresses</h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Choose where your orders should find you.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="border border-gray-200 hover:border-gray-300 bg-white text-gray-700 hover:text-gray-900 text-xs font-semibold px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 transition self-start sm:self-auto shadow-xs cursor-pointer"
        >
          <Plus size={14} />
          <span>Add address</span>
        </button>
      </div>

      {/* Addresses Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {addresses.map((addr) => {
          const isDef = addr.isDefault;
          return (
            <div
              key={addr.id}
              className={`rounded-2xl p-4 flex flex-col justify-between transition ${
                isDef
                  ? 'border-2 border-primary/30 bg-blue-50/20'
                  : 'border border-gray-200 bg-white'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-sm text-gray-900">
                    {addr.label}
                  </span>
                  {isDef && (
                    <span className="bg-blue-100 text-primary font-semibold text-[11px] px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                      <Check size={11} className="stroke-[3]" />
                      <span>Default</span>
                    </span>
                  )}
                </div>

                <div className="text-xs text-gray-600 space-y-0.5 leading-relaxed">
                  <p>{addr.street}</p>
                  <p>
                    {addr.city} {addr.postalCode}
                  </p>
                  <p>{addr.country}</p>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex items-center gap-2 mt-4 pt-3 border-t border-gray-100">
                {!isDef && (
                  <button
                    type="button"
                    onClick={() => handleSetDefault(addr.id)}
                    className="border border-gray-200 hover:bg-gray-50 text-gray-700 text-[11px] font-medium px-2.5 py-1 rounded-lg transition cursor-pointer"
                  >
                    Set as default
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleOpenEdit(addr)}
                  className="border border-gray-200 hover:bg-gray-50 text-gray-700 text-[11px] font-medium px-2.5 py-1 rounded-lg flex items-center gap-1 transition cursor-pointer"
                >
                  <Edit2 size={11} />
                  <span>Edit</span>
                </button>
                {!isDef && (
                  <button
                    type="button"
                    onClick={() => handleDelete(addr.id)}
                    className="text-gray-400 hover:text-rose-600 p-1 rounded-lg transition cursor-pointer ml-auto"
                    title="Delete address"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {isModalOpen && (
        <AddressModal
          key={addressToEdit?.id || 'new'}
          isOpen={isModalOpen}
          addressToEdit={addressToEdit}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
};

export default AddressList;
