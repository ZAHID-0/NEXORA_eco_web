import { Eye } from 'lucide-react';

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
};

function StoreCard({ store }: Props) {
  return (
    <div className='bg-white rounded-lg overflow-hidden'>
      <img src={store.banner} alt={store.name} className='h-28 w-full object-cover' />
      <div className='relative px-4 pt-5 pb-3'>
        <img src={store.logo} alt={store.name} className='h-12 rounded-xl absolute -top-6' />
        <div className='mt-3'>
          <div>
            <h3 className='font-bold text-gray-800 tracking-tight'>{store.name}</h3>
            <p className='text-[.8rem] tracking-tighter font-semibold'>{store.category}</p>
          </div>
          <div className='flex text-[.8rem] tracking-tighter font-bold mt-2 gap-10'>
            <p className='flex items-center gap-1'><Eye size={14} />{store.visits} visits</p>
            <p>{store.followers} followers</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default StoreCard
