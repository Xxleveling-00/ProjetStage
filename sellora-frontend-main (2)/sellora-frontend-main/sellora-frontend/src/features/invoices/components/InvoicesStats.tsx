import {
  DollarSign,
  Receipt,
  Clock3,
  CheckCircle2,
} from "lucide-react";

import { motion } from "framer-motion";
import { useTranslation } from "../../../i18n";

interface Props {
  totalRevenue: number;

  totalInvoices: number;

  pendingInvoices: number;

  paidInvoices: number;
}

const InvoicesStats = ({
  totalRevenue,
  totalInvoices,
  pendingInvoices,
  paidInvoices,
}: Props) => {
  const { t } = useTranslation();

  const cards = [
    {
      titleKey: "revenueTotal" as const,
      value: `${totalRevenue} DH`,
      icon: <DollarSign size={28} />,
      gradient:
        "from-cyan-500 via-blue-500 to-indigo-600",
      glow:
        "shadow-cyan-500/30",
    },

    {
      titleKey: "totalInvoices" as const,
      value: totalInvoices,
      icon: <Receipt size={28} />,
      gradient:
        "from-indigo-500 via-purple-500 to-pink-500",
      glow:
        "shadow-purple-500/30",
    },

    {
      titleKey: "pendingInvoices" as const,
      value: pendingInvoices,
      icon: <Clock3 size={28} />,
      gradient:
        "from-yellow-400 via-orange-500 to-red-500",
      glow:
        "shadow-orange-500/30",
    },

    {
      titleKey: "paidInvoices" as const,
      value: paidInvoices,
      icon: <CheckCircle2 size={28} />,
      gradient:
        "from-green-400 via-emerald-500 to-teal-600",
      glow:
        "shadow-emerald-500/30",
    },
  ];

  return (
    <div className="grid grid-cols-4 gap-6 mb-8">

      {cards.map((card, index) => (
        <motion.div
          key={card.titleKey}

          initial={{
            opacity: 0,
            y: 50,
          }}

          animate={{
            opacity: 1,
            y: 0,
          }}

          transition={{
            duration: 0.5,
            delay: index * 0.1,
          }}

          whileHover={{
            scale: 1.04,
            y: -8,
          }}

          className={`
            relative
            overflow-hidden
            rounded-[28px]
            border
            border-white/10
            bg-white/5
            backdrop-blur-2xl
            p-6
            transition-all
            shadow-2xl
            ${card.glow}
          `}
        >

          {/* GLOW */}
          <div
            className={`
              absolute
              inset-0
              opacity-20
              bg-gradient-to-br
              ${card.gradient}
            `}
          />

          {/* TOP ICON */}
          <div
            className={`
              relative
              w-16
              h-16
              rounded-2xl
              bg-gradient-to-r
              ${card.gradient}
              flex
              items-center
              justify-center
              text-white
              shadow-2xl
              mb-6
            `}
          >
            {card.icon}
          </div>

          {/* TITLE */}
          <p className="relative text-gray-400 text-sm mb-2">
            {t(card.titleKey)}
          </p>

          {/* VALUE */}
          <h1 className="relative text-4xl font-black text-white tracking-tight">
            {card.value}
          </h1>

          {/* DECOR */}
          <div
            className={`
              absolute
              -right-10
              -bottom-10
              w-40
              h-40
              rounded-full
              blur-3xl
              opacity-20
              bg-gradient-to-r
              ${card.gradient}
            `}
          />
        </motion.div>
      ))}
    </div>
  );
};

export default InvoicesStats;