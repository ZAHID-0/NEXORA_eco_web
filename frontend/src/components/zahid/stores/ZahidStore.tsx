import { Eye, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import storeLogo from '../../../assets/placeholders/store-logo.svg';
import { useMarketplace } from '../../../contexts/zahid/useMarketplace';
import type { StoreCardProps, StoreLayoutProps } from '../../../types/zahid';

export function StoreCard({ store, rank }: StoreCardProps) {
  const { followerCountsByStoreId } = useMarketplace();
  const followers = followerCountsByStoreId[store.id] ?? store.followers;

  return (
    <article className='marketplace-card bg-white rounded-lg overflow-hidden'>
      <Link to={`/store/${store.id}`} className="block transition hover:shadow-md">
        <div className='relative'>
          <img src={store.banner} alt={store.name} className='h-28 w-full object-cover' />
          {rank !== undefined && <span className='absolute top-3 left-3 bg-white/90 text-gray-700 text-[0.6rem] font-bold px-2 py-0.5 rounded-full'>#{rank} most visited</span>}
        </div>
        <div className='relative px-4 pt-5 pb-3'>
          <img src={store.logo} alt="" className='h-12 w-12 rounded-xl absolute -top-6 object-cover' onError={(event) => { event.currentTarget.src = storeLogo; }} />
          <div className='mt-3'>
            <div>
              <h3 className='font-bold text-gray-900 text-sm tracking-tight'>{store.name}</h3>
              <p className='text-xs text-gray-400 font-medium mt-0.5'>{store.category}</p>
            </div>
            <div className='flex text-xs font-semibold text-gray-500 mt-2 gap-6'>
              <p className='flex items-center gap-1'><Eye size={13} />{store.visits} visits</p>
              {followers !== undefined && <p>{followers} followers</p>}
            </div>
          </div>
        </div>
      </Link>
    </article>
  )
}

export function StoreLayout({ store }: StoreLayoutProps) {
  const { followedStoreIds, followerCountsByStoreId, toggleFollow } = useMarketplace();
  const isFollowing = followedStoreIds.includes(store.id);
  const followers = followerCountsByStoreId[store.id] ?? store.followers;

  return (
    <div className='shadow-gray-800 shadow-md rounded-xl overflow-hidden'>
      <div className="bg-cover bg-center py-4 px-6 rounded-t-xl space-y-2" style={{ backgroundImage: `url(${store.banner})` }}>
        <p className='text-[0.65rem] font-bold tracking-widest text-primary-light'>MAKE ROOM FOR GOOD THINGS</p>
        <h2 className='text-3xl text-white font-semibold'>Home is in the details</h2>
        <p className='text-xs font-medium text-gray-300 max-w-80'>{store.description}</p>
        <h4 className='bg-white text-gray-700 my-2 w-fit px-3 py-1.5 rounded-md text-xs font-semibold'>Explore {store.category}</h4>
      </div>
      <div className='bg-white pt-0 pb-4 px-6 rounded-b-xl'>
        <div className='flex relative'>
          <img src={store.logo} className='h-13 w-13 rounded-xl absolute -top-4 border-2 border-white' alt="Store logo" />
          <div className='flex justify-between flex-1'>
            <div className='ml-20'>
              <h1 className='font-semibold text-3xl text-gray-900 tracking-wider'>{store.name}</h1>
              <p className='text-sm font-semibold'>{store.description}</p>
            </div>
            <div className='flex gap-3 mt-2'>
              <button
                type="button"
                onClick={() => toggleFollow(store.id)}
                aria-pressed={isFollowing}
                className={`flex h-fit items-center gap-1 rounded-xl border-2 p-2 text-[.8rem] font-bold ${
                  isFollowing
                    ? 'border-primary bg-primary-light/30 text-primary'
                    : 'border-gray-300 text-gray-700'
                }`}
              >
                <Heart size={18} className={isFollowing ? 'fill-primary text-primary' : ''} />
                {isFollowing ? 'Following' : 'Follow'}
              </button>
            </div>
          </div>
        </div>
        <div className='flex gap-10 mt-3'>
          <h3 className='flex flex-col'><span className='font-bold text-gray-800'>{store.city}</span><span className='text-[0.8rem] font-semibold'>City</span></h3>
          <h3 className='flex flex-col'><span className='font-bold text-gray-800'>{store.visits}</span><span className='text-[0.8rem] font-semibold'>Visits</span></h3>
          <h3 className='flex flex-col'><span className='font-bold text-gray-800'>{followers === undefined ? '—' : followers}</span><span className='text-[0.8rem] font-semibold'>Followers</span></h3>
          <h3 className='flex flex-col'><span className='font-bold text-gray-800'>Since {store.createdAt ? store.createdAt.slice(0, 4) : '2026'}</span><span className='text-[0.8rem] font-semibold'>On Nexora</span></h3>
        </div>
      </div>
    </div>
  )
}
