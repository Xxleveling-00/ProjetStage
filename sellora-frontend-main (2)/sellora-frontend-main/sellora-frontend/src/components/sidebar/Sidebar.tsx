import {
  LayoutDashboard,
  Package,
  Users,
  Truck,
  ShoppingBag,
  Receipt,
  RotateCcw,
  FileText,
  BarChart3,
  Settings,
  Boxes,
    ShieldCheck,

  UserCog,
  FolderTree,
  ShoppingCart,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTranslation } from "../../i18n";
import { Link, useLocation } from "react-router-dom";

const Sidebar = () => {
  const location = useLocation();
  const { user } = useAuth();
  const { t } = useTranslation();

  const links = [
    {
      translationKey: "dashboard" as const,
      icon: <LayoutDashboard size={20} />,
      path: "/",
      roles: ["ADMIN", "MANAGER", "CAISSIER"],
    },
    {
      translationKey: "products" as const,
      path: "/products",
      icon: <Package size={20} />,
      roles: ["ADMIN", "MANAGER"],
    },
    {
      translationKey: "categories" as const,
      path: "/categories",
      icon: <FolderTree size={20} />,
      roles: ["ADMIN", "MANAGER"],
    },
    {
      translationKey: "clients" as const,
      path: "/clients",
      icon: <Users size={20} />,
      roles: ["ADMIN", "MANAGER"],
    },
    {
      translationKey: "suppliers" as const,
      path: "/suppliers",
      icon: <Truck size={20} />,
      roles: ["ADMIN", "MANAGER"],
    },
    {
      translationKey: "achats" as const,
      path: "/achats",
      icon: <ShoppingBag size={20} />,
      roles: ["ADMIN", "MANAGER"],
    },
    {
      translationKey: "ventes" as const,
      path: "/ventes",
      icon: <ShoppingCart size={20} />,
      roles: ["ADMIN", "MANAGER", "CAISSIER"],
    },
    {
      translationKey: "invoices" as const,
      path: "/invoices",
      icon: <Receipt size={20} />,
      roles: ["ADMIN", "MANAGER"],
    },
    {
      translationKey: "devis" as const,
      path: "/devis",
      icon: <FileText size={20} />,
      roles: ["ADMIN", "MANAGER"],
    },
    {
      translationKey: "returns" as const,
      path: "/returns",
      icon: <RotateCcw size={20} />,
      roles: ["ADMIN", "MANAGER"],
    },
    {
      translationKey: "stock" as const,
      path: "/stock",
      icon: <Boxes size={20} />,
      roles: ["ADMIN", "MANAGER", "CAISSIER"],
    },
    {
  translationKey: "roles" as const,
  path: "/roles",
  icon: <ShieldCheck size={20} />,
  roles: ["ADMIN"],
},
    
    {
      translationKey: "users" as const,
      icon: <UserCog size={20} />,
      path: "/users",
      roles: ["ADMIN"],
    },
    
    {
      translationKey: "reports" as const,
      path: "/reports",
      icon: <BarChart3 size={20} />,
      roles: ["ADMIN", "MANAGER", "CAISSIER"],
    },
    {
      translationKey: "settings" as const,
      icon: <Settings size={20} />,
      path: "/settings",
      roles: ["ADMIN"],
    },
  ];

  return (
    <div className="w-[270px] bg-[#081028] border-r border-white/10 min-h-screen p-5">
      <div className="mb-10">
        <h1 className="text-4xl font-black bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
          Sellora
        </h1>
        <p className="text-gray-500 mt-2 text-sm">
          {t("smartStockManagement")}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {links
          .filter((link) => link.roles.includes(user?.role || "CAISSIER"))
          .map((link) => (
            <Link
              to={link.path}
              key={link.path}
              className={`sidebar-link flex items-center gap-4 p-4 rounded-2xl cursor-pointer transition-all duration-300
              ${
                location.pathname === link.path
                  ? "bg-gradient-to-r from-blue-500 to-cyan-400 text-white shadow-lg shadow-cyan-500/20"
                  : "text-gray-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              <div>{link.icon}</div>
              <span className="font-medium">{t(link.translationKey)}</span>
            </Link>
          ))}
      </div>
    </div>
  );
};

export default Sidebar;