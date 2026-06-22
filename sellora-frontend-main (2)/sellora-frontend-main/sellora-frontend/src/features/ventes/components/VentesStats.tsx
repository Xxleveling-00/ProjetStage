import { motion } from "framer-motion";
import { ShoppingCart, CheckCircle, Clock, TrendingUp } from "lucide-react";

interface Props {
  totalVentes: number;
  totalRevenue: number;
  completedVentes: number;
  pendingVentes: number;
}

const StatCard = ({
  icon,
  label,
  value,
  gradient,
  glow,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  gradient: string;
  glow: string;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    whileHover={{ scale: 1.03, y: -4 }}
    className={`relative overflow-hidden rounded-3xl border p-6 ${gradient}`}
    style={{ boxShadow: glow }}
  >
    <motion.div
      animate={{ scale: [1, 1.3, 1], opacity: [0.12, 0.22, 0.12] }}
      transition={{ duration: 4, repeat: Infinity }}
      className="absolute -top-6 -right-6 w-32 h-32 rounded-full bg-white/10"
    />
    <div className="relative z-10 flex items-center gap-4">
      <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center text-white flex-shrink-0">
        {icon}
      </div>
      <div>
        <p className="text-white/70 text-sm font-medium">{label}</p>
        <p className="text-white text-3xl font-black mt-0.5">{value}</p>
      </div>
    </div>
  </motion.div>
);

const VentesStats = ({ totalVentes, totalRevenue, completedVentes, pendingVentes }: Props) => (
  <div className="grid grid-cols-4 gap-5 mb-8">
    <StatCard
      icon={<ShoppingCart size={26} />}
      label="Total ventes"
      value={totalVentes}
      gradient="bg-gradient-to-br from-cyan-600/30 to-blue-700/20 border-cyan-500/20"
      glow="0 0 30px rgba(6,182,212,0.15)"
    />
    <StatCard
      icon={<TrendingUp size={26} />}
      label="Chiffre d'affaires"
      value={`${totalRevenue.toLocaleString()} DH`}
      gradient="bg-gradient-to-br from-violet-600/30 to-purple-700/20 border-violet-500/20"
      glow="0 0 30px rgba(139,92,246,0.15)"
    />
    <StatCard
      icon={<CheckCircle size={26} />}
      label="Ventes complétées"
      value={completedVentes}
      gradient="bg-gradient-to-br from-emerald-600/30 to-teal-700/20 border-emerald-500/20"
      glow="0 0 30px rgba(16,185,129,0.15)"
    />
    <StatCard
      icon={<Clock size={26} />}
      label="En attente"
      value={pendingVentes}
      gradient="bg-gradient-to-br from-amber-600/30 to-orange-700/20 border-amber-500/20"
      glow="0 0 30px rgba(245,158,11,0.15)"
    />
  </div>
);

export default VentesStats;