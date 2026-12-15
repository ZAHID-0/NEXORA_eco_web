import { Mail, Phone, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import logo from "../assets/logo/logo-full-white.svg";

export default function Footer() {
  return (
    <footer className="bg-[#0F2A5E] text-blue-200">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 md:flex-row md:items-center md:justify-between">
        <Link to="/" aria-label="Nexora home">
          <img src={logo} alt="Nexora" className="h-7 w-fit" />
        </Link>

        <div className="flex flex-col gap-2 text-sm sm:flex-row sm:gap-6">
          <p className="flex items-center gap-2">
            <Mail size={15} /> hello@nexora.test
          </p>
          <p className="flex items-center gap-2">
            <Phone size={15} /> +212 600 000 000
          </p>
          <p className="flex items-center gap-2">
            <MapPin size={15} /> Casablanca, Morocco
          </p>
        </div>
      </div>

      <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 px-4 py-4 text-xs text-blue-300 sm:flex-row">
        <p>© {new Date().getFullYear()} Nexora. All rights reserved.</p>
        <nav aria-label="Footer navigation" className="flex flex-wrap justify-center gap-4">
          <Link to="/" className="hover:text-white">Discover</Link>
          <Link to="/shop" className="hover:text-white">Shop</Link>
          <Link to="/stores" className="hover:text-white">Stores</Link>
          <Link to="/bag" className="hover:text-white">Bag</Link>
          <Link to="/account" className="hover:text-white">Account</Link>
          <Link to="/seller" className="hover:text-white">Seller hub</Link>
        </nav>
      </div>
    </footer>
  );
}