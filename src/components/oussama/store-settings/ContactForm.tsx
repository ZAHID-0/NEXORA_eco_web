import type { StoreSettings } from '../../../services/oussama/types';

type Props = {
  store: StoreSettings;
  onChange: (updates: Partial<StoreSettings>) => void;
};

export default function ContactForm({ store, onChange }: Props) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
      <div>
        <h3 className="text-base font-bold text-gray-900">Contact & fulfillment</h3>
        <p className="text-xs text-gray-500 mt-0.5">
          How shoppers and Nexora support reach your store.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-gray-700">Support email</label>
          <input
            type="email"
            value={store.email ?? ''}
            onChange={(e) => onChange({ email: e.target.value })}
            placeholder="contact@store.test"
            className="w-full h-10 px-3.5 rounded-lg border border-gray-200 text-sm text-gray-900 outline-none focus:border-primary"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-gray-700">Phone / WhatsApp</label>
          <input
            type="text"
            value={store.phone ?? ''}
            onChange={(e) => onChange({ phone: e.target.value })}
            placeholder="+212 600 000 002"
            className="w-full h-10 px-3.5 rounded-lg border border-gray-200 text-sm text-gray-900 outline-none focus:border-primary"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-gray-700">Website or social link</label>
        <input
          type="text"
          value={store.website ?? ''}
          onChange={(e) => onChange({ website: e.target.value })}
          placeholder="https://nexora.test/stores/s1"
          className="w-full h-10 px-3.5 rounded-lg border border-gray-200 text-sm text-gray-900 outline-none focus:border-primary"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-gray-700">Fulfillment note</label>
        <input
          type="text"
          value={store.pickupNote ?? ''}
          onChange={(e) => onChange({ pickupNote: e.target.value })}
          placeholder="Orders are packed directly in Casablanca."
          className="w-full h-10 px-3.5 rounded-lg border border-gray-200 text-sm text-gray-900 outline-none focus:border-primary"
        />
      </div>
    </div>
  );
}
