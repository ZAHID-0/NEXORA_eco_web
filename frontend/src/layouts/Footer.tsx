import { Mail, Phone, MapPin } from "lucide-react";
import logo from "../assets/logo/logo-full-white.svg";

export default function Footer() {
  return (
    <footer className="bg-[#0F2A5E] text-blue-200">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 md:flex-row md:items-center md:justify-between">
        <img src={logo} alt="Nexora" className="h-7 w-fit" />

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

      <div className="border-t border-white/10 py-4 text-center text-xs text-blue-300">
        © {new Date().getFullYear()} Nexora. All rights reserved.
      </div>
    </footer>
  );
}