import { Search } from "lucide-react"

function ClientHeader() {
  return (
    <div className='bg-white w-full border-b-2 border-gray-200'>
        <div className='max-w-7xl mx-auto px-20'>
            <div className='flex h-16 items-center justify-between gap-8'>

                <div className="flex items-center gap-8 flex-1 min-w-0">
                    <div className='flex gap-2 shrink-0'>
                        <img src="/logo.png" alt="logo" className='w-9 h-9' />
                        <h4 className='font-bold text-xl text-gray-900'>NEXORA</h4>
                    </div>

                    <div className="flex items-center gap-2 flex-1 min-w-0">
                        <div className="relative max-w-lg w-full">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input 
                                type="text" 
                                className='bg-gray-100 w-full h-10 pl-10 pr-4 rounded-lg border outline-none border-gray-200 focus:border-primary focus:border' 
                                placeholder='Search products, stores and more' 
                            />
                        </div>
                        <button className="bg-primary text-white px-4 h-9 rounded-lg hover:bg-blue-700 shrink-0">
                            Search
                        </button>
                    </div>
                </div>

                <div className='shrink-0'>
                    <h1>Profile</h1>
                </div>

            </div>

            <div className='flex h-12 items-center border-t-2 border-gray-100 gap-8'>
                <ul className="flex gap-x-8 font-semibold">
                    <li className="hover:text-primary hover:cursor-pointer p-2">Discover</li>
                    <li className="hover:text-primary hover:cursor-pointer p-2">Shop All</li>
                    <li className="hover:text-primary hover:cursor-pointer p-2">Stores</li>
                    <li className="hover:text-primary hover:cursor-pointer p-2">Home</li>
                    <li className="hover:text-primary hover:cursor-pointer p-2">Beauty</li>
                    <li className="hover:text-primary hover:cursor-pointer p-2">Tech</li>
                </ul>
            </div>
        </div>
    </div>
  )
}

export default ClientHeader
