import { useAuth } from "../../context/AuthContext";
import { motion } from "framer-motion";
import { User, Mail, ShieldCheck, Calendar } from "lucide-react";

const Profile = () => {
  const { user } = useAuth();

  const initials = user?.name
    ?.split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "AD";

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-white/10 overflow-hidden"
        style={{ background: "linear-gradient(135deg, rgba(6,182,212,0.15), rgba(139,92,246,0.15))" }}
      >
        <div className="p-8 flex items-center gap-6">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-cyan-500 to-violet-500 flex items-center justify-center text-white text-3xl font-black border-4 border-white/20">
              {initials}
            </div>
            <div className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-emerald-400 border-2 border-[#081028]" />
          </div>
          <div>
            <h1 className="text-white text-2xl font-black">{user?.name}</h1>
            <p className="text-slate-400 text-sm mt-1">{user?.email}</p>
            <span className="inline-flex items-center gap-1.5 mt-2 bg-cyan-500/20 border border-cyan-500/30 rounded-lg px-3 py-1 text-cyan-300 text-xs font-semibold">
              <ShieldCheck size={12} /> {user?.role}
            </span>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-3xl border border-white/10 bg-white/5 p-6 space-y-4"
      >
        <h2 className="text-white font-bold text-lg mb-4">Informations personnelles</h2>
        {[
          { icon: <User size={16} className="text-cyan-400" />, label: "Nom complet", value: user?.name },
          { icon: <Mail size={16} className="text-violet-400" />, label: "Email", value: user?.email },
          { icon: <ShieldCheck size={16} className="text-emerald-400" />, label: "Rôle", value: user?.role },
          { icon: <Calendar size={16} className="text-amber-400" />, label: "Statut", value: "Actif" },
        ].map((item) => (
          <div key={item.label} className="flex items-center justify-between py-3 border-b border-white/8 last:border-0">
            <div className="flex items-center gap-3 text-slate-400 text-sm">
              {item.icon}
              {item.label}
            </div>
            <span className="text-white text-sm font-semibold">{item.value}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
};

export default Profile;
