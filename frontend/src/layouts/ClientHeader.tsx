import { Moon, Search, ShoppingBag } from "lucide-react"
import logoMark from '../assets/logo/logo-mark.svg'
import avatarPlaceholder from '../assets/placeholders/avatar.svg'

function ClientHeader() {
  return (
    <div className='bg-white w-full border-b-2 border-gray-200'>
        <div className='max-w-7xl mx-auto px-20'>
            <div className='flex h-16 items-center justify-between gap-8'>

                <div className="flex items-center gap-8 flex-1 min-w-0">
                    <div className='flex items-center gap-2 shrink-0'>
                        <img src={logoMark} alt="Nexora" className='w-9 h-9' />
                        <h4 className='font-bold text-xl text-gray-900'>NEXORA</h4>
                    </div>

                    <div className="flex items-center gap-2 flex-1 min-w-0">
                        <div className="relative max-w-lg w-full">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input type="text" className='bg-gray-100 w-full h-10 pl-10 pr-4 rounded-lg border outline-none border-gray-200 focus:border-primary focus:border' placeholder='Search products, stores and more' />
                        </div>
                        <button className="bg-primary text-white px-4 h-9 rounded-lg hover:bg-blue-700 shrink-0 cursor-pointer">Search</button>
                    </div>
                </div>

                <div className='flex items-center gap-3 shrink-0'>
                    <button className='text-gray-500 hover:text-gray-800 cursor-pointer'><Moon size={20} /></button>
                    <button className='relative text-gray-500 hover:text-gray-800 cursor-pointer'>
                        <ShoppingBag size={20} />
                        <span className='absolute -top-1 -right-1 bg-primary text-white text-[0.5rem] font-bold w-4 h-4 rounded-full flex items-center justify-center'>3</span>
                    </button>
                    <div className='w-8 h-8 rounded-full overflow-hidden border-2 border-gray-200'>
                        <img src={avatarPlaceholder} alt="Avatar" className='w-full h-full object-cover' />
                    </div>
                </div>

            </div>

            <div className='flex h-12 items-center border-t-2 border-gray-100 gap-8'>
                <ul className="flex gap-x-8 font-semibold">
                    <li className="hover:text-primary hover:cursor-pointer p-2">Discover</li>
                    <li className="hover:text-primary hover:cursor-pointer p-2">Shop All</li>
                    <li className="hover:text-primary hover:cursor-pointer p-2">Stores</li>
                    <li className="hover:text-primary hover:cursor-pointer p-2">Home & living</li>
                    <li className="hover:text-primary hover:cursor-pointer p-2">Style</li>
                    <li className="hover:text-primary hover:cursor-pointer p-2">Beauty</li>
                    <li className="hover:text-primary hover:cursor-pointer p-2">Gifts</li>
                </ul>
            </div>
        </div>
    </div>
  )
}

export default ClientHeader
