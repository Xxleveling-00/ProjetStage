import { useState, useEffect } from "react";
import {
  Package, Users, ShoppingCart, AlertTriangle,
  TrendingUp, TrendingDown, ArrowUpRight, Activity,
  Zap, Clock,
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  Tooltip, CartesianGrid, PieChart, Pie, Cell,
} from "recharts";
import { motion } from "framer-motion";
import { useTranslation } from "../../i18n";
import { reportsApi, ventesApi, stockApi } from "../../services/api";
import type { DashboardStats } from "../../services/api";
import type { Vente } from "../../features/ventes/types/vente.types";
import type { StockProduct } from "../../features/stock/data/stock.data";
// ─── Data (replaced by API) ─────────────────────────────────────────────────────────────────────
// Data loaded from API

// ─── Animated Counter ─────────────────────────────────────────────────────────
const Counter = ({ target, suffix = "" }: { target: number; suffix?: string }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / 40;
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 30);
    return () => clearInterval(timer);
  }, [target]);
  return <>{count.toLocaleString()}{suffix}</>;
};

// ─── Stat Card ────────────────────────────────────────────────────────────────
const StatCard = ({
  icon, label, value, suffix, change, positive, gradient, glow, delay,
}: {
  icon: React.ReactNode; label: string; value: number; suffix?: string;
  change: string; positive: boolean; gradient: string; glow: string; delay: number;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.5 }}
    whileHover={{ scale: 1.02, y: -4 }}
    className={`relative overflow-hidden rounded-3xl border p-6 ${gradient}`}
    style={{ boxShadow: glow }}
  >
    <motion.div
      animate={{ scale: [1, 1.4, 1], opacity: [0.1, 0.2, 0.1] }}
      transition={{ duration: 4, repeat: Infinity }}
      className="absolute -top-8 -right-8 w-36 h-36 rounded-full bg-white/10"
    />
    <motion.div
      animate={{ scale: [1.2, 1, 1.2], opacity: [0.05, 0.15, 0.05] }}
      transition={{ duration: 6, repeat: Infinity }}
      className="absolute -bottom-6 -left-6 w-28 h-28 rounded-full bg-white/10"
    />
    <div className="relative z-10">
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center text-white">
          {icon}
        </div>
        <span className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-xl ${
          positive ? "bg-emerald-500/20 text-emerald-300" : "bg-red-500/20 text-red-300"
        }`}>
          {positive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
          {change}
        </span>
      </div>
      <p className="text-white/60 text-sm font-medium mb-1">{label}</p>
      <p className="text-white text-3xl font-black">
        <Counter target={value} suffix={suffix} />
      </p>
    </div>
  </motion.div>
);

// ─── Custom Tooltip ───────────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0f172a] border border-white/10 rounded-2xl px-4 py-3 shadow-2xl">
      <p className="text-gray-400 text-xs mb-2">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} className="text-sm font-bold" style={{ color: p.color }}>
          {p.name === "ventes" ? "Ventes" : "Achats"} : {p.value.toLocaleString()} DH
        </p>
      ))}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────

const Dashboard = () => {
  const { t } = useTranslation();
  const [now, setNow] = useState(new Date());
  const [stats,     setStats]     = useState<DashboardStats | null>(null);
  const [ventes,    setVentes]    = useState<Vente[]>([]);
  const [alertes,   setAlertes]   = useState<StockProduct[]>([]);
  const [weeklyData,setWeeklyData]= useState<{ day: string; ventes: number; achats: number }[]>([]);
  const [categoryData,setCategoryData] = useState<{ name: string; value: number; color: string }[]>([]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    Promise.all([
      reportsApi.getDashboard(),
      ventesApi.getAll(),
      stockApi.getAll(),
      reportsApi.getSales(new Date().getFullYear()),
    ]).then(([s, v, stock, sales]) => {
      setStats(s);
      setVentes(v.slice(0, 5));
      setAlertes(stock.filter(p => p.status === "LOW_STOCK" || p.status === "OUT_OF_STOCK").slice(0, 5));
      setWeeklyData(sales.slice(-7).map(r => ({ day: r.month, ventes: r.revenue, achats: r.expenses })));
      const cats: Record<string, number> = {};
      stock.forEach(p => { cats[p.category] = (cats[p.category] || 0) + p.quantity; });
      const colors = ["#06b6d4", "#6366f1", "#10b981", "#f59e0b", "#ef4444"];
      setCategoryData(Object.entries(cats).slice(0, 5).map(([name, value], i) => ({ name, value, color: colors[i] })));
    }).catch(() => {});
  }, []);

  const recentVentes = ventes;

  const greetHour = now.getHours();
  const greet = greetHour < 12 ? "Bonjour" : greetHour < 18 ? "Bon après-midi" : "Bonsoir";

  return (
    <div className="p-8 space-y-8 min-h-screen">

      {/* ── HEADER ─────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <p className="text-gray-400 text-sm font-medium mb-1 flex items-center gap-2">
            <Zap size={14} className="text-cyan-400" />
            {greet}, Admin
          </p>
          <h1 className="text-5xl font-black text-white leading-tight">
            {t("dashboard")}
          </h1>
          <p className="text-gray-500 mt-2 text-sm">{t("welcomeMessage")}</p>
        </div>

        {/* ── RIGHT SIDE HEADER ── */}
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            className="w-2 h-2 rounded-full bg-emerald-400"
          />
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/5 border border-white/10">
            <Clock size={14} className="text-cyan-400" />
            <span className="text-white text-sm font-semibold">
              {now.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
            </span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
            <Activity size={14} className="text-emerald-400" />
            <span className="text-emerald-300 text-sm font-bold">Système actif</span>
          </div>

          {/* ✅ ProfileDropdown — zdat hna */}
        
        </div>
      </motion.div>

      {/* ── STAT CARDS ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-4 gap-5">
        <StatCard icon={<Package size={22} />} label={t("totalProducts")} value={stats?.totalProducts ?? 0}
          change="+12%" positive gradient="bg-gradient-to-br from-cyan-600/30 to-blue-700/20 border-cyan-500/20"
          glow="0 0 40px rgba(6,182,212,0.15)" delay={0} />
        <StatCard icon={<Users size={22} />} label={t("clients")} value={stats?.totalClients ?? 0}
          change="+8%" positive gradient="bg-gradient-to-br from-violet-600/30 to-purple-700/20 border-violet-500/20"
          glow="0 0 40px rgba(139,92,246,0.15)" delay={0.1} />
        <StatCard icon={<ShoppingCart size={22} />} label={t("sales")} value={stats?.totalRevenue ?? 0} suffix=" DH"
          change="+23%" positive gradient="bg-gradient-to-br from-emerald-600/30 to-teal-700/20 border-emerald-500/20"
          glow="0 0 40px rgba(16,185,129,0.15)" delay={0.2} />
        <StatCard icon={<AlertTriangle size={22} />} label={t("lowStock")} value={stats?.lowStockProducts ?? 0}
          change="+3" positive={false} gradient="bg-gradient-to-br from-red-600/30 to-rose-700/20 border-red-500/20"
          glow="0 0 40px rgba(239,68,68,0.15)" delay={0.3} />
      </div>

      {/* ── CHARTS ROW ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-[2fr_1fr] gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-black text-white">{t("weeklyRevenue")}</h2>
              <p className="text-gray-500 text-sm mt-0.5">{t("revenueAnalyticsOverview")}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 text-xs text-gray-400">
                <div className="w-2.5 h-2.5 rounded-full bg-cyan-400" /> Ventes
              </div>
              <div className="flex items-center gap-1.5 text-xs text-gray-400">
                <div className="w-2.5 h-2.5 rounded-full bg-violet-400" /> Achats
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
                <TrendingUp size={13} className="text-cyan-400" />
                <span className="text-cyan-300 text-xs font-bold">{(stats?.totalRevenue ?? 0).toLocaleString()} DH</span>
              </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={weeklyData}>
              <defs>
                <linearGradient id="gVentes" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#06b6d4" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gAchats" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" stroke="#4b5563" tick={{ fontSize: 12, fill: "#6b7280" }} />
              <YAxis stroke="#4b5563" tick={{ fontSize: 11, fill: "#6b7280" }} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="ventes" stroke="#06b6d4" strokeWidth={2.5} fill="url(#gVentes)" dot={false} />
              <Area type="monotone" dataKey="achats" stroke="#8b5cf6" strokeWidth={2.5} fill="url(#gAchats)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-6"
        >
          <h2 className="text-xl font-black text-white mb-1">Catégories</h2>
          <p className="text-gray-500 text-sm mb-4">Répartition des ventes</p>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={categoryData} cx="50%" cy="50%" innerRadius={45} outerRadius={75}
                paddingAngle={3} dataKey="value">
                {categoryData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} stroke="transparent" />
                ))}
              </Pie>
              <Tooltip formatter={(v: any) => [`${v}%`, ""]} contentStyle={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {categoryData.map((c) => (
              <div key={c.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                  <span className="text-gray-400 text-xs">{c.name}</span>
                </div>
                <span className="text-white text-xs font-bold">{c.value}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* ── BOTTOM ROW ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-[2fr_1fr] gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-6"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl font-black text-white">Ventes récentes</h2>
              <p className="text-gray-500 text-sm">5 dernières transactions</p>
            </div>
            <button className="flex items-center gap-1.5 text-cyan-400 text-xs font-semibold hover:text-cyan-300 transition-colors">
              Voir tout <ArrowUpRight size={13} />
            </button>
          </div>
          <div className="space-y-1">
            {recentVentes.map((v, i) => (
              <motion.div
                key={v.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + i * 0.07 }}
                className="flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-white text-xs font-bold">
                    #{v.id}
                  </div>
                  <div>
                    <p className="text-white text-sm font-semibold">{v.client_name}</p>
                    <p className="text-gray-500 text-xs">{new Date(v.date_vente).toLocaleDateString("fr-FR")}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-cyan-300 font-bold text-sm">{v.total.toLocaleString()} DH</span>
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                    v.statut === "COMPLETED" ? "bg-emerald-500/20 text-emerald-300"
                    : v.statut === "PENDING"   ? "bg-yellow-500/20 text-yellow-300"
                    : "bg-red-500/20 text-red-300"
                  }`}>{v.statut}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-6"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl font-black text-white">Alertes stock</h2>
              <p className="text-gray-500 text-sm">À réapprovisionner</p>
            </div>
            <div className="w-7 h-7 rounded-xl bg-red-500/20 flex items-center justify-center">
              <span className="text-red-300 text-xs font-black">{alertes.length}</span>
            </div>
          </div>
          <div className="space-y-3">
            {alertes.map((a, i) => (
              <motion.div
                key={a.name}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 + i * 0.08 }}
                className={`flex items-center justify-between p-4 rounded-2xl border ${
                  a.status === "OUT_OF_STOCK"
                    ? "bg-red-500/10 border-red-500/20"
                    : "bg-yellow-500/10 border-yellow-500/20"
                }`}
              >
                <div className="flex items-center gap-3">
                  <AlertTriangle size={16} className={a.status === "OUT_OF_STOCK" ? "text-red-400" : "text-yellow-400"} />
                  <p className="text-white text-sm font-semibold">{a.name}</p>
                </div>
                <span className={`text-xs font-black ${a.status === "OUT_OF_STOCK" ? "text-red-300" : "text-yellow-300"}`}>
                  {a.quantity === 0 ? "Rupture" : `Qté: ${a.quantity}`}
                </span>
              </motion.div>
            ))}
          </div>

          <div className="mt-5 pt-5 border-t border-white/10">
            <p className="text-gray-500 text-xs mb-3">Ventes cette semaine</p>
            <div className="flex items-end gap-1.5 h-16">
              {weeklyData.map((d, i) => {
                const pct = (d.ventes / 9100) * 100;
                return (
                  <motion.div key={d.day}
                    initial={{ height: 0 }}
                    animate={{ height: `${pct}%` }}
                    transition={{ delay: 0.9 + i * 0.05, duration: 0.4 }}
                    className="flex-1 rounded-t-lg bg-gradient-to-t from-cyan-600 to-cyan-400 min-h-[4px]"
                  />
                );
              })}
            </div>
            <div className="flex justify-between mt-1.5">
              {weeklyData.map((d) => (
                <span key={d.day} className="flex-1 text-center text-gray-600 text-[10px]">{d.day}</span>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;