import { ChevronDown, Moon, Search, ShoppingBag } from 'lucide-react'
import logoMark from '../../../assets/logo/logo-mark.svg'

interface PreviewHeaderProps {
  userName: string
  cartCount?: number
}

function PreviewHeader({ userName, cartCount = 0 }: PreviewHeaderProps) {
  const initials = userName
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-5 px-5">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <img src={logoMark} alt="" className="h-8 w-8" />
            <span className="text-sm font-bold tracking-[0.18em] text-gray-900">NEXORA</span>
          </div>
          <nav className="hidden items-center gap-6 text-sm font-medium text-gray-600 md:flex" aria-label="Marketplace">
            <span>Discover</span>
            <span>Independent stores</span>
          </nav>
        </div>

        <label className="relative hidden w-full max-w-sm md:block">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            placeholder="Search products and stores"
            className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2 pl-9 pr-3 text-xs outline-none focus:border-primary"
          />
        </label>

        <div className="flex items-center gap-3 text-gray-600">
          <div className="relative">
            <ShoppingBag size={18} />
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </div>
          <Moon size={18} />
          <div className="flex items-center gap-2 pl-1">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-primary">
              {initials}
            </span>
            <span className="hidden text-xs font-semibold text-gray-900 sm:inline">{userName}</span>
            <ChevronDown size={14} className="hidden sm:block" />
          </div>
        </div>
      </div>
    </header>
  )
}

export default PreviewHeader
