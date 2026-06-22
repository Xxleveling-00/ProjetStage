import { motion } from "framer-motion";
import { ShoppingCart, Package, Users, FileText, RotateCcw, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { activityApi } from "../../services/api";

// Icon + color mapping based on action type keyword
const getIconMeta = (action: string) => {
  const a = action.toLowerCase();
  if (a.includes("vente") || a.includes("sale"))
    return { icon: <ShoppingCart size={16} />, color: "text-cyan-400", bg: "bg-cyan-500/10" };
  if (a.includes("produit") || a.includes("stock"))
    return { icon: <Package size={16} />, color: "text-violet-400", bg: "bg-violet-500/10" };
  if (a.includes("client"))
    return { icon: <Users size={16} />, color: "text-emerald-400", bg: "bg-emerald-500/10" };
  if (a.includes("facture") || a.includes("devis"))
    return { icon: <FileText size={16} />, color: "text-amber-400", bg: "bg-amber-500/10" };
  if (a.includes("retour"))
    return { icon: <RotateCcw size={16} />, color: "text-red-400", bg: "bg-red-500/10" };
  return { icon: <FileText size={16} />, color: "text-slate-400", bg: "bg-slate-500/10" };
};

const formatTime = (dateStr: string) => {
  try {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
    if (diff < 60) return "Il y a quelques secondes";
    if (diff < 3600) return `Il y a ${Math.floor(diff / 60)} min`;
    if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)}h`;
    return date.toLocaleDateString("fr-FR");
  } catch {
    return dateStr;
  }
};

const Activity = () => {
  const [activities, setActivities] = useState<any[]>([]);
  const [isLoading, setIsLoading]   = useState(true);
  const [error, setError]           = useState(false);

  useEffect(() => {
    setIsLoading(true);
    activityApi
      .getAll()
      .then((data) => { setActivities(data); setError(false); })
      .catch(() => setError(true))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="max-w-2xl mx-auto space-y-6">

      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-white text-2xl font-black">Activité récente</h1>
        <p className="text-slate-500 text-sm mt-1">Historique des dernières actions</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-3xl border border-white/10 bg-white/5 divide-y divide-white/8"
      >
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 size={28} className="text-cyan-400 animate-spin" />
          </div>
        ) : error ? (
          <div className="py-14 text-center text-slate-500">
            <p>Impossible de charger l'activité.</p>
          </div>
        ) : activities.length === 0 ? (
          <div className="py-14 text-center text-slate-500">Aucune activité récente.</div>
        ) : (
          activities.map((a, i) => {
            const meta = getIconMeta(a.action ?? a.label ?? "");
            return (
              <motion.div
                key={a.id ?? i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + i * 0.06 }}
                className="flex items-center gap-4 px-6 py-4 hover:bg-white/5 transition-colors"
              >
                <div className={`w-9 h-9 rounded-xl ${meta.bg} ${meta.color} flex items-center justify-center flex-shrink-0`}>
                  {meta.icon}
                </div>
                <div className="flex-1">
                  <p className="text-white text-sm font-semibold">{a.action ?? a.label}</p>
                  <p className="text-slate-500 text-xs mt-0.5">{a.details ?? a.detail ?? ""}</p>
                </div>
                <span className="text-slate-600 text-xs flex-shrink-0">
                  {formatTime(a.createdAt ?? a.timestamp ?? a.time ?? "")}
                </span>
              </motion.div>
            );
          })
        )}
      </motion.div>

    </div>
  );
};

export default Activity;
