import { useState } from 'react'
import type { Store } from "./StoreCard"
import { Heart, Mail } from 'lucide-react';

type Props = {
  store: Store;
};

function StoreLayout({ store }: Props) {
  const [following, setFollowing] = useState<boolean>(false);

  return (
    <div className='shadow-gray-800 shadow-md rounded-xl overflow-hidden'>
      <div className="bg-cover bg-center py-4 px-6 rounded-t-xl space-y-2" style={{ backgroundImage: `url(${store.banner})` }}>
        <p className='text-[0.6rem] font-bold tracking-widest text-primary-light'>MAKE ROOM FOR GOOD THINGS</p>
        <h2 className='text-3xl text-white font-semibold'>Home is in the details</h2>
        <p className='text-[0.6rem] font-semibold text-gray-300 max-w-80'>{store.description}</p>
        <h4 className='bg-white text-gray-600 my-2 w-fit p-2 rounded-md text-[0.7rem] font-bold'>Explore {store.category}</h4>
      </div>
      <div className='bg-white pt-0 pb-4 px-6 rounded-b-xl'>
        <div className='flex relative'>
          <img src={store.logo} className='h-13 w-13 rounded-xl absolute -top-4 border-2 border-white' alt="Store logo" />
          <div className='flex justify-between flex-1'>
            <div className='ml-20'>
              <h2 className='font-semibold text-3xl text-gray-900 tracking-wider'>{store.name}</h2>
              <p className='text-sm font-semibold'>{store.description}</p>
            </div>
            <div className='flex gap-3 mt-2'>
              <button onClick={() => setFollowing(!following)} className={`flex items-center border-2 rounded-xl h-fit p-2 text-[.8rem] font-bold gap-1 cursor-pointer ${following ? 'border-primary text-primary bg-primary-light/30' : 'border-gray-300 text-gray-700'}`}>
                <Heart size={18} className={following ? 'fill-primary text-primary' : ''} /> {following ? 'Following' : 'Follow'}
              </button>
              <button className='flex items-center border-2 border-gray-300 rounded-xl h-fit p-2 text-[.8rem] font-bold gap-1 text-gray-700 cursor-pointer'>
                <Mail size={18} /> Contact
              </button>
            </div>
          </div>
        </div>
        <div className='flex gap-10 mt-3'>
          <h3 className='flex flex-col'><span className='font-bold text-gray-800'>{store.city}</span><span className='text-[0.8rem] font-semibold'>City</span></h3>
          <h3 className='flex flex-col'><span className='font-bold text-gray-800'>{store.visits}</span><span className='text-[0.8rem] font-semibold'>Visits</span></h3>
          <h3 className='flex flex-col'><span className='font-bold text-gray-800'>{following ? store.followers + 1 : store.followers}</span><span className='text-[0.8rem] font-semibold'>Followers</span></h3>
          <h3 className='flex flex-col'><span className='font-bold text-gray-800'>Since {store.createdAt ? store.createdAt.slice(0, 4) : '2026'}</span><span className='text-[0.8rem] font-semibold'>On Nexora</span></h3>
        </div>
      </div>
    </div>
  )
}

export default StoreLayout
