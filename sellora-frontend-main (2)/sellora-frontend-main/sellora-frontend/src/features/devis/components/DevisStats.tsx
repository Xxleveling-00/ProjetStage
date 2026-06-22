import { motion } from "framer-motion";
import { FileText, Clock, CheckCircle, XCircle } from "lucide-react";

type Props = {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  totalAmount: number;
};

const DevisStats = ({ total, pending, approved, rejected, totalAmount }: Props) => {
  const cards = [
    {
      title: "Total Devis",
      value: total,
      sub: "devis créés",
      icon: FileText,
      gradient: "from-cyan-500/20 to-blue-600/10",
      iconBg: "bg-cyan-500/20",
      iconColor: "text-cyan-400",
      glowColor: "bg-cyan-500/10",
      valueColor: "text-white",
    },
    {
      title: "En Attente",
      value: pending,
      sub: "à traiter",
      icon: Clock,
      gradient: "from-yellow-500/20 to-orange-500/10",
      iconBg: "bg-yellow-500/20",
      iconColor: "text-yellow-400",
      glowColor: "bg-yellow-500/10",
      valueColor: "text-white",
    },
    {
      title: "Approuvés",
      value: approved,
      sub: "confirmés",
      icon: CheckCircle,
      gradient: "from-green-500/20 to-emerald-600/10",
      iconBg: "bg-green-500/20",
      iconColor: "text-green-400",
      glowColor: "bg-green-500/10",
      valueColor: "text-white",
    },
    {
      title: "Refusés",
      value: rejected,
      sub: "annulés",
      icon: XCircle,
      gradient: "from-red-500/20 to-pink-600/10",
      iconBg: "bg-red-500/20",
      iconColor: "text-red-400",
      glowColor: "bg-red-500/10",
      valueColor: "text-white",
    },
    {
      title: "Montant Total",
      value: `${totalAmount.toLocaleString()} DH`,
      sub: "chiffre d'affaires",
      icon: FileText,
      gradient: "from-purple-500/20 to-violet-600/10",
      iconBg: "bg-purple-500/20",
      iconColor: "text-purple-400",
      glowColor: "bg-purple-500/10",
      valueColor: "text-cyan-400",
      wide: true,
    },
  ];

  return (
    <div className="grid grid-cols-4 gap-5 mb-8">
      {cards.slice(0, 4).map((card, i) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            whileHover={{ scale: 1.03 }}
            className={`relative rounded-3xl p-6 border border-white/10 bg-gradient-to-br ${card.gradient} overflow-hidden`}
          >
            <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full ${card.glowColor}`} />
            <div className={`w-12 h-12 rounded-2xl ${card.iconBg} flex items-center justify-center mb-4`}>
              <Icon size={22} className={card.iconColor} />
            </div>
            <p className="text-gray-400 text-sm">{card.title}</p>
            <h2 className={`text-3xl font-black mt-1 ${card.valueColor}`}>
              {card.value}
            </h2>
            <p className="text-gray-500 text-xs mt-1">{card.sub}</p>
          </motion.div>
        );
      })}

      {/* Wide card - Montant Total */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.32 }}
        whileHover={{ scale: 1.02 }}
        className="col-span-4 relative rounded-3xl p-6 border border-white/10 bg-gradient-to-br from-purple-500/20 to-violet-600/10 overflow-hidden flex items-center justify-between"
      >
        <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-purple-500/10" />
        <div className="absolute -left-4 -bottom-4 w-24 h-24 rounded-full bg-violet-500/5" />
        <div className="flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-purple-500/20 flex items-center justify-center">
            <FileText size={26} className="text-purple-400" />
          </div>
          <div>
            <p className="text-gray-400 text-sm">Montant Total des Devis</p>
            <p className="text-gray-500 text-xs">chiffre d'affaires estimé</p>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-4xl font-black text-cyan-400">
            {totalAmount.toLocaleString()} DH
          </h2>
          <p className="text-gray-500 text-xs mt-1">{total} devis au total</p>
        </div>
      </motion.div>
    </div>
  );
};

export default DevisStats;