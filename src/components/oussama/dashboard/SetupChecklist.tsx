import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Circle } from 'lucide-react';
import type { Product, StoreSettings } from '../../../services/oussama/types';

type Props = {
  store: StoreSettings;
  products: Product[];
};

export default function SetupChecklist({ store, products }: Props) {
  const steps = [
    {
      label: 'Set store name, logo & description',
      done: Boolean(store.name && store.description && store.logo),
      to: '/seller/store',
    },
    {
      label: 'Choose brand color & layout',
      done: Boolean(store.color && store.landingLayout),
      to: '/seller/store',
    },
    {
      label: 'Publish at least 1 active product',
      done: products.some((p) => p.status === 'active'),
      to: '/seller/products/new',
    },
    {
      label: 'Add shipping & contact info',
      done: Boolean(store.shipping && store.email),
      to: '/seller/store',
    },
    {
      label: 'Check store statistics',
      done: store.visits > 0,
      to: '/seller/statistics',
    },
  ];

  const completed = steps.filter((s) => s.done).length;
  const percent = Math.round((completed / steps.length) * 100);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4 h-full">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-gray-900">Finish your store</h3>
          <p className="text-xs font-medium text-gray-500 mt-0.5">
            {completed} of {steps.length} steps completed
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-primary-light text-primary text-xs font-bold">
          {percent}%
        </span>
      </div>

      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className="h-full bg-primary rounded-full" style={{ width: `${percent}%` }} />
      </div>

      <div className="space-y-2">
        {steps.map((step) => (
          <Link
            key={step.label}
            to={step.to}
            className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-gray-100 hover:border-primary/40 hover:bg-primary-light/20"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {step.done ? (
                <CheckCircle2 size={18} className="text-green-600 shrink-0" />
              ) : (
                <Circle size={18} className="text-gray-300 shrink-0" />
              )}
              <span
                className={`text-xs font-semibold truncate ${
                  step.done ? 'text-gray-500 line-through' : 'text-gray-800'
                }`}
              >
                {step.label}
              </span>
            </div>
            <ArrowRight size={14} className="text-gray-400 shrink-0" />
          </Link>
        ))}
      </div>
    </div>
  );
}
