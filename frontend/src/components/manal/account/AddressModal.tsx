// Import useEffect, useState, and FormEvent from React
import { useEffect, useState, type FormEvent } from 'react';
// Import close (X) icon
import { X } from 'lucide-react';
// Import Address type for UI display
import type { Address } from '../../../types/manal';

// Props accepted by AddressModal
interface AddressModalProps {
  addressToEdit?: Address | null; // Existing address when editing, or null when adding
  onClose: () => void; // Function to close the modal
  onSave?: (data: Omit<Address, 'id'>) => Promise<void> | void; // Saves address to backend when provided
}

// Preset label buttons shown at the top of the form
const addressLabels = ['Home', 'Work', 'Studio', 'Other'];

// Popup modal UI for adding or editing a shipping address
function AddressModal({ addressToEdit, onClose, onSave }: AddressModalProps) {
  // Input states initialized from addressToEdit (or empty defaults for a new address)
  const [label, setLabel] = useState(addressToEdit?.label ?? 'Home');
  const [street, setStreet] = useState(addressToEdit?.street ?? '');
  const [city, setCity] = useState(addressToEdit?.city ?? '');
  const [postalCode, setPostalCode] = useState(addressToEdit?.postalCode ?? '');
  const [country, setCountry] = useState(addressToEdit?.country ?? 'Morocco');
  const [isDefault, setIsDefault] = useState(addressToEdit?.isDefault ?? false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Close the modal when pressing Escape
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Save to backend if onSave is provided, otherwise run preview callback
  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError('');
    if (!onSave) {
      setFormError('Address saving is unavailable. Please sign in again.');
      return;
    }
    setSubmitting(true);
    try {
      await onSave({ label, street, city, postalCode, country, isDefault });
      onClose();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Could not save the address.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    // Dark backdrop overlay centered over the screen
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="address-modal-title"
        className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-6 shadow-2xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Modal header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <h3 id="address-modal-title" className="text-lg font-bold text-gray-900">
            {addressToEdit ? 'Edit address' : 'Add address'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={18} />
          </button>
        </div>

        {/* Address form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
          {formError && (
            <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {formError}
            </p>
          )}
          {/* Address label selector buttons */}
          <div>
            <p className="mb-1.5 font-semibold text-gray-700">Label</p>
            <div className="flex flex-wrap gap-2">
              {addressLabels.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setLabel(item)}
                  className={`cursor-pointer rounded-lg border px-3 py-1.5 font-medium ${
                    label === item
                      ? 'border-primary bg-blue-50 font-bold text-primary'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Street address input */}
          <label className="block space-y-1 font-semibold text-gray-700">
            <span>Street address</span>
            <input
              type="text"
              required
              placeholder="Street and apartment"
              value={street}
              onChange={(event) => setStreet(event.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-xs font-normal text-gray-900 outline-none focus:border-primary"
            />
          </label>

          {/* City and Postal Code inputs side-by-side */}
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1 font-semibold text-gray-700">
              <span>City</span>
              <input
                type="text"
                required
                placeholder="City"
                value={city}
                onChange={(event) => setCity(event.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-xs font-normal text-gray-900 outline-none focus:border-primary"
              />
            </label>
            <label className="block space-y-1 font-semibold text-gray-700">
              <span>Postal code</span>
              <input
                type="text"
                required
                placeholder="Postal code"
                value={postalCode}
                onChange={(event) => setPostalCode(event.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-xs font-normal text-gray-900 outline-none focus:border-primary"
              />
            </label>
          </div>

          {/* Country input */}
          <label className="block space-y-1 font-semibold text-gray-700">
            <span>Country</span>
            <input
              type="text"
              required
              placeholder="Country"
              value={country}
              onChange={(event) => setCountry(event.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-xs font-normal text-gray-900 outline-none focus:border-primary"
            />
          </label>

          {/* Default address checkbox */}
          <label className="flex cursor-pointer items-center gap-2 pt-1 font-medium text-gray-700">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(event) => setIsDefault(event.target.checked)}
              className="rounded border-gray-300 accent-primary"
            />
            Set as default address
          </label>

          {/* Cancel and Save buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 cursor-pointer rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 cursor-pointer rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              {submitting ? 'Saving...' : 'Save address'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddressModal;
