import { motion } from "framer-motion";
import {
  Users,
  ShieldCheck,
  UserCheck,
  UserX,
} from "lucide-react";

const stats = [
  {
    title: "Total Users",
    value: "24",
    icon: <Users size={24} />,
    color: "from-cyan-400 to-blue-500",
  },
  {
    title: "Admins",
    value: "3",
    icon: <ShieldCheck size={24} />,
    color: "from-indigo-400 to-purple-500",
  },
  {
    title: "Active",
    value: "18",
    icon: <UserCheck size={24} />,
    color: "from-green-400 to-emerald-500",
  },
  {
    title: "Suspended",
    value: "6",
    icon: <UserX size={24} />,
    color: "from-red-400 to-pink-500",
  },
];

const UserStats = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.title}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          whileHover={{ scale: 1.03 }}
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-6"
        >
          <div
            className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${stat.color} opacity-20 blur-3xl`}
          />

          <div className="relative z-10 flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm mb-2">
                {stat.title}
              </p>

              <h2 className="text-4xl font-black text-white">
                {stat.value}
              </h2>
            </div>

            <div
              className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-white shadow-2xl`}
            >
              {stat.icon}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default UserStats;