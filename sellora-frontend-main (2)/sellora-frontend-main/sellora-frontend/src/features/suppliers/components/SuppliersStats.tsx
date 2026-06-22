import {
  Truck,
  Boxes,
  Wallet,
  Building2,
} from "lucide-react";

import { motion } from "framer-motion";

interface Props {
  totalSuppliers: number;

  activeSuppliers: number;

  totalProducts: number;

  totalAmount: number;
}

const SuppliersStats = ({
  totalSuppliers,
  activeSuppliers,
  totalProducts,
  totalAmount,
}: Props) => {
  const cards = [
    {
      title: "Fournisseurs",
      value: totalSuppliers,
      icon: <Truck size={28} />,
      gradient:
        "from-cyan-500 to-blue-600",
    },

    {
      title: "Actifs",
      value: activeSuppliers,
      icon: <Building2 size={28} />,
      gradient:
        "from-green-500 to-emerald-600",
    },

    {
      title: "Produits",
      value: totalProducts,
      icon: <Boxes size={28} />,
      gradient:
        "from-pink-500 to-purple-600",
    },

    {
      title: "Montant",
      value: `${totalAmount} DH`,
      icon: <Wallet size={28} />,
      gradient:
        "from-yellow-500 to-orange-600",
    },
  ];

  return (
    <div className="grid grid-cols-4 gap-6 mb-8">

      {cards.map((card, index) => (
        <motion.div
          key={card.title}

          initial={{
            opacity: 0,
            y: 30,
          }}

          animate={{
            opacity: 1,
            y: 0,
          }}

          transition={{
            delay: index * 0.1,
          }}

          whileHover={{
            scale: 1.03,
            y: -5,
          }}

          className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-2xl p-6 shadow-2xl"
        >

          <div
            className={`
              absolute inset-0 opacity-10
              bg-gradient-to-br
              ${card.gradient}
            `}
          />

          <div
            className={`
              w-16 h-16 rounded-2xl
              bg-gradient-to-r
              ${card.gradient}
              flex items-center justify-center
              text-white shadow-2xl mb-5
            `}
          >
            {card.icon}
          </div>

          <p className="text-gray-400 text-sm mb-2">
            {card.title}
          </p>

          <h1 className="text-4xl font-black text-white">
            {card.value}
          </h1>
        </motion.div>
      ))}
    </div>
  );
};

export default SuppliersStats;