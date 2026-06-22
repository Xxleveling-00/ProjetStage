import { Users, UserCheck, Wallet, UserPlus } from "lucide-react";
import { motion } from "framer-motion";

interface Props {
  totalClients: number;
  activeClients: number;
  revenue: number;
  newClients: number;
}

const ClientsStats = ({ totalClients, activeClients, revenue, newClients }: Props) => {
  const cards = [
    {
      title: "Total Clients",
      value: totalClients,
      icon: Users,
      gradient: "from-cyan-500/20 to-blue-600/10",
      iconBg: "bg-cyan-500/20",
      iconColor: "text-cyan-400",
      glow: "bg-cyan-500/10",
    },
    {
      title: "Clients Actifs",
      value: activeClients,
      icon: UserCheck,
      gradient: "from-green-500/20 to-emerald-600/10",
      iconBg: "bg-green-500/20",
      iconColor: "text-green-400",
      glow: "bg-green-500/10",
    },
    {
      title: "Chiffre d'affaires",
      value: `${revenue.toLocaleString()} DH`,
      icon: Wallet,
      gradient: "from-yellow-500/20 to-orange-600/10",
      iconBg: "bg-yellow-500/20",
      iconColor: "text-yellow-400",
      glow: "bg-yellow-500/10",
    },
    {
      title: "Nouveaux clients",
      value: newClients,
      icon: UserPlus,
      gradient: "from-pink-500/20 to-purple-600/10",
      iconBg: "bg-pink-500/20",
      iconColor: "text-pink-400",
      glow: "bg-pink-500/10",
    },
  ];

  return (
    <div className="grid grid-cols-4 gap-5 mb-8">
      {cards.map((card, i) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            whileHover={{ scale: 1.03, y: -4 }}
            className={`relative rounded-3xl p-6 border border-white/10 bg-gradient-to-br ${card.gradient} overflow-hidden`}
          >
            <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full ${card.glow}`} />
            <div className={`w-12 h-12 rounded-2xl ${card.iconBg} flex items-center justify-center mb-4`}>
              <Icon size={22} className={card.iconColor} />
            </div>
            <p className="text-gray-400 text-sm">{card.title}</p>
            <h2 className="text-3xl font-black text-white mt-1">{card.value}</h2>
          </motion.div>
        );
      })}
    </div>
  );
};

export default ClientsStats;