import { Eye } from 'lucide-react';
import storeLogo from '../../assets/placeholders/store-logo.svg';

export type Store = {
  id: string;
  name: string;
  category: string;
  city: string;
  description: string;
  logo: string;
  banner: string;
  visits: number;
  followers: number;
  createdAt?: string;
  shipping?: string;
};

type Props = {
  store: Store;
  rank?: number;
};

function StoreCard({ store, rank }: Props) {
  return (
    <div className='bg-white rounded-lg overflow-hidden'>
      <div className='relative'>
        <img src={store.banner} alt={store.name} className='h-28 w-full object-cover' />
        {rank && <span className='absolute top-3 left-3 bg-white/90 text-gray-700 text-[0.6rem] font-bold px-2 py-0.5 rounded-full'>#{rank} most visited</span>}
      </div>
      <div className='relative px-4 pt-5 pb-3'>
        <img src={store.logo} alt={store.name} className='h-12 rounded-xl absolute -top-6' onError={(e) => { e.currentTarget.src = storeLogo; }} />
        <div className='mt-3'>
          <div>
            <h3 className='font-bold text-gray-900 text-sm tracking-tight'>{store.name}</h3>
            <p className='text-xs text-gray-400 font-medium mt-0.5'>{store.category}</p>
          </div>
          <div className='flex text-xs font-semibold text-gray-500 mt-2 gap-6'>
            <p className='flex items-center gap-1'><Eye size={13} />{store.visits} visits</p>
            <p>{store.followers} followers</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default StoreCard
