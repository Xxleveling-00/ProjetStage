import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Settings, Activity, LogOut, ShieldCheck, ChevronDown } from "lucide-react";

export type { ProfileDropdownProps };
interface ProfileDropdownProps {
  user: {
    name: string;
    email: string;
    role: string;
    initials: string;
  };
  stats: {
    products: number;
    clients: number;
    sales: number;
  };
  onLogout: () => void;
}

export const ProfileDropdown = ({ user, stats, onLogout }: ProfileDropdownProps) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-white/8 border border-white/15 hover:bg-white/12 transition-colors"
      >
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-cyan-500 to-violet-500 flex items-center justify-center text-white text-xs font-bold">
          {user.initials}
        </div>
        <span className="text-sm font-semibold text-slate-200">{user.name}</span>
        <ChevronDown size={14} className={`text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -8 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 top-full mt-2 w-72 bg-[#1e293b] border border-white/10 rounded-2xl overflow-hidden shadow-2xl z-50"
          >
            {/* Profile Header */}
            <div className="p-5 bg-gradient-to-br from-cyan-500/10 to-violet-500/10 border-b border-white/8 flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-500 to-violet-500 flex items-center justify-center text-white text-lg font-black border-2 border-white/20">
                  {user.initials}
                </div>
                <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#1e293b]" />
              </div>
              <div>
                <p className="text-white font-bold text-sm">{user.name}</p>
                <p className="text-slate-500 text-xs mb-1.5">{user.email}</p>
                <span className="inline-flex items-center gap-1 bg-cyan-500/15 border border-cyan-500/30 rounded-md px-2 py-0.5 text-cyan-300 text-[11px] font-semibold">
                  <ShieldCheck size={10} /> {user.role}
                </span>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 divide-x divide-white/8 border-b border-white/8">
              {[
                { label: "Produits", value: stats.products },
                { label: "Clients",  value: stats.clients  },
                { label: "Ventes",   value: stats.sales    },
              ].map(s => (
                <div key={s.label} className="py-3 text-center">
                  <p className="text-white text-lg font-black">{s.value}</p>
                  <p className="text-slate-600 text-[10px] uppercase tracking-wider">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Menu */}
            <div className="p-2">
              {[
                { icon: <User size={15} />,      label: "Mon profil"       },
                { icon: <Settings size={15} />,  label: "Paramètres"       },
                { icon: <Activity size={15} />,  label: "Activité récente" },
              ].map(item => (
                <button key={item.label} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-white/6 transition-colors text-sm">
                  {item.icon}
                  {item.label}
                </button>
              ))}

              <div className="my-1 border-t border-white/8" />

              <button
                onClick={onLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors text-sm"
              >
                <LogOut size={15} />
                Déconnexion
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};