import {
  TrendingUp, ShoppingCart, DollarSign, BarChart3,
  Users, RotateCcw, Download, Loader2, AlertCircle, ChevronLeft, ChevronRight,
} from "lucide-react";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useTranslation } from "../../i18n";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  Tooltip, CartesianGrid, BarChart, Bar,
  PieChart, Pie, Cell, Legend,
  LineChart, Line,
} from "recharts";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { reportsApi } from "../../services/api";
import type { SalesReport } from "../../features/reports/types/report.types";

const COLORS = ["#06b6d4", "#8b5cf6", "#10b981", "#f59e0b"];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0f1e3d] border border-white/10 rounded-2xl px-4 py-3 shadow-xl">
        <p className="text-gray-400 text-xs mb-1">{label}</p>
        {payload.map((p: any, i: number) => (
          <p key={i} className="text-sm font-bold" style={{ color: p.color }}>
            {p.name}: {typeof p.value === "number" && p.value > 1000
              ? `${p.value.toLocaleString()} DH`
              : p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const Reports = () => {
  const { t } = useTranslation();
  const [activeChart, setActiveChart] = useState<"revenue" | "orders" | "expenses">("revenue");
  const [exporting, setExporting] = useState(false);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  
  const [reportsData, setReportsData] = useState<SalesReport[]>([]);
  const [isLoading, setIsLoading]     = useState(true);
  const [loadError, setLoadError]     = useState(false);

  useEffect(() => {
    setIsLoading(true);
    setLoadError(false);
    reportsApi
      .getSales(selectedYear)
      .then((data) => { setReportsData(data); })
      .catch(() => setLoadError(true))
      .finally(() => setIsLoading(false));
  }, [selectedYear]);

const totalRevenue  = reportsData.reduce((acc, d) => acc + d.revenue, 0);
const totalOrders   = reportsData.reduce((acc, d) => acc + d.orders, 0);
const totalExpenses = reportsData.reduce((acc, d) => acc + d.expenses, 0);
const totalReturns  = reportsData.reduce((acc, d) => acc + d.returns, 0);
const totalClients  = reportsData.reduce((acc, d) => acc + d.clients, 0);
const totalProfit   = totalRevenue - totalExpenses;
const avgRevenue    = reportsData.length > 0 ? Math.round(totalRevenue / reportsData.length) : 0;

const lastMonth  = reportsData.length > 1 ? reportsData[reportsData.length - 1] : null;
const prevMonth  = reportsData.length > 1 ? reportsData[reportsData.length - 2] : null;
const growthRate = lastMonth && prevMonth && prevMonth.revenue > 0
  ? Math.round(((lastMonth.revenue - prevMonth.revenue) / prevMonth.revenue) * 100)
  : 0;

  // Pie data labels will be translated dynamically in render
  const pieData = [
    { name: "revenue",  value: totalRevenue },
    { name: "expenses", value: totalExpenses },
    { name: "profit",   value: totalProfit },
    { name: "returns",  value: totalReturns * 1000 },
  ];

  const handleExport = () => {
    setExporting(true);
    try {
      const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      const pageW = doc.internal.pageSize.getWidth();

      // ── Header ──────────────────────────────────────────────
      doc.setFillColor(8, 145, 178);
      doc.rect(0, 0, pageW, 22, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.text(t("sellorReport"), 14, 14);

      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text(new Date().toLocaleDateString("fr-FR"), pageW - 14, 14, { align: "right" });

      // ── KPI Cards ────────────────────────────────────────────
      const cards = [
        { label: t("totalRevenue"),   value: `${totalRevenue.toLocaleString()} DH`,                        color: [8, 145, 178] },
        { label: t("netProfit"),      value: `${totalProfit.toLocaleString()} DH`,                         color: [16, 185, 129] },
        { label: t("orders"),         value: String(totalOrders),                                           color: [139, 92, 246] },
        { label: t("activeClients"), value: String(totalClients),                                         color: [245, 158, 11] },
        { label: t("avgMonthlyRevenue"),value: `${avgRevenue.toLocaleString()} DH`,                      color: [6, 182, 212] },
        { label: t("growth"),         value: `${growthRate > 0 ? "+" : ""}${growthRate}%`,                 color: growthRate >= 0 ? [16, 185, 129] : [239, 68, 68] },
        { label: t("totalReturns"),   value: String(totalReturns),                                         color: [249, 115, 22] },
      ];

      const cardW = (pageW - 28 - 6 * 4) / 7;
      const cardY = 28;

      cards.forEach(({ label, value, color }, i) => {
        const x = 14 + i * (cardW + 4);
        doc.setFillColor(color[0], color[1], color[2]);
        doc.roundedRect(x, cardY, cardW, 22, 3, 3, "F");
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.text(label, x + cardW / 2, cardY + 7, { align: "center" });
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text(value, x + cardW / 2, cardY + 16, { align: "center" });
      });

      // ── Section title ────────────────────────────────────────
      doc.setTextColor(30, 41, 59);
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.text(t("monthlyDetails"), 14, 58);

      // ── Data table ───────────────────────────────────────────
      autoTable(doc, {
        startY: 62,
        margin: { left: 14, right: 14 },
        head: [[t("month"), t("revenueDH"), t("expensesDH"), t("profitDH"), t("orders"), t("clients"), t("returns")]],
        body: reportsData.map((d) => [
          d.month,
          d.revenue.toLocaleString(),
          d.expenses.toLocaleString(),
          (d.revenue - d.expenses).toLocaleString(),
          d.orders,
          d.clients,
          d.returns,
        ]),
        headStyles: {
          fillColor: [8, 145, 178],
          textColor: [255, 255, 255],
          fontStyle: "bold",
          fontSize: 9,
          halign: "center",
        },
        bodyStyles: {
          fontSize: 9,
          halign: "center",
          textColor: [30, 41, 59],
        },
        alternateRowStyles: {
          fillColor: [240, 249, 255],
        },
        columnStyles: {
          0: { halign: "left", fontStyle: "bold" },
          3: { textColor: [16, 185, 129] },
        },
        tableLineColor: [226, 232, 240],
        tableLineWidth: 0.2,
      });

      // ── Footer ───────────────────────────────────────────────
      const finalY = (doc as any).lastAutoTable.finalY + 8;
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.setFont("helvetica", "normal");
      doc.text(
        `${t("sellorAnalyticsGenerated")} ${new Date().toLocaleString("fr-FR")}`,
        pageW / 2,
        Math.min(finalY, 200),
        { align: "center" }
      );

      // ── Save ─────────────────────────────────────────────────
      const fileName = `rapport-sellora-${new Date().toISOString().slice(0, 10)}.pdf`;
      doc.save(fileName);
    } catch (err) {
      console.error("Erreur export PDF:", err);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="p-8 space-y-8">

      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black text-white">{t("reportsAnalytics")}</h1>
          <p className="text-gray-400 mt-2">{t("smartPerformanceAnalysis")}</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Year selector */}
          <div className="flex items-center gap-1 rounded-2xl bg-white/5 border border-white/10 px-3 h-14">
            <button
              onClick={() => setSelectedYear((y) => y - 1)}
              className="w-8 h-8 rounded-xl hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition"
            >
              <ChevronLeft size={18} />
            </button>
            <span className="text-white font-bold w-12 text-center">{selectedYear}</span>
            <button
              onClick={() => setSelectedYear((y) => y + 1)}
              disabled={selectedYear >= new Date().getFullYear()}
              className="w-8 h-8 rounded-xl hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition disabled:opacity-30"
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleExport}
            disabled={exporting || isLoading || reportsData.length === 0}
            className="h-14 px-6 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold flex items-center gap-3 shadow-2xl disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Download size={20} className={exporting ? "animate-bounce" : ""} />
            {exporting ? t("exporting") : t("exportPDF")}
          </motion.button>
        </div>
      </div>

      {/* LOADING / ERROR */}
      {isLoading && (
        <div className="flex items-center justify-center py-24">
          <Loader2 size={36} className="text-cyan-400 animate-spin" />
        </div>
      )}
      {!isLoading && loadError && (
        <div className="flex flex-col items-center justify-center py-20 gap-4 text-slate-500">
          <AlertCircle size={40} className="text-red-400" />
          <p>Impossible de charger les données de rapports.</p>
          <button
            onClick={() => { setSelectedYear((y) => y); }}
            className="px-5 py-2 rounded-xl bg-white/10 text-white text-sm hover:bg-white/20 transition"
          >
            Réessayer
          </button>
        </div>
      )}

      {!isLoading && !loadError && (
        <>
      {/* STATS CARDS */}
      <div className="grid grid-cols-4 gap-5">
        {[
          { title: t("totalRevenue"),   value: `${totalRevenue.toLocaleString()} DH`, icon: DollarSign,   gradient: "from-cyan-500/20 to-blue-600/10",    iconBg: "bg-cyan-500/20",   iconColor: "text-cyan-400",   glow: "bg-cyan-500/10" },
          { title: t("netProfit"),      value: `${totalProfit.toLocaleString()} DH`,  icon: TrendingUp,   gradient: "from-green-500/20 to-emerald-600/10", iconBg: "bg-green-500/20",  iconColor: "text-green-400",  glow: "bg-green-500/10" },
          { title: t("orders"),         value: totalOrders,                            icon: ShoppingCart, gradient: "from-purple-500/20 to-violet-600/10", iconBg: "bg-purple-500/20", iconColor: "text-purple-400", glow: "bg-purple-500/10" },
          { title: t("activeClients"), value: totalClients,                           icon: Users,        gradient: "from-orange-500/20 to-amber-600/10",  iconBg: "bg-orange-500/20", iconColor: "text-orange-400", glow: "bg-orange-500/10" },
        ].map((card, i) => {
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
              <p className="text-white text-2xl font-black mt-1">{card.value}</p>
            </motion.div>
          );
        })}
      </div>

      {/* SECONDARY STATS */}
      <div className="grid grid-cols-3 gap-5">
        {[
          { title: t("avgMonthlyRevenue"), value: `${avgRevenue.toLocaleString()} DH`, icon: BarChart3,  color: "text-cyan-400",   bg: "bg-cyan-500/10",   border: "border-cyan-500/20" },
          { title: t("growth"),           value: `${growthRate > 0 ? "+" : ""}${growthRate}%`, icon: TrendingUp, color: growthRate >= 0 ? "text-green-400" : "text-red-400", bg: growthRate >= 0 ? "bg-green-500/10" : "bg-red-500/10", border: growthRate >= 0 ? "border-green-500/20" : "border-red-500/20" },
          { title: t("totalReturns"),    value: totalReturns,                          icon: RotateCcw, color: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/20" },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.08 }}
              className={`rounded-3xl p-5 border ${card.border} ${card.bg} flex items-center gap-4`}
            >
              <div className={`w-12 h-12 rounded-2xl ${card.bg} border ${card.border} flex items-center justify-center flex-shrink-0`}>
                <Icon size={22} className={card.color} />
              </div>
              <div>
                <p className="text-gray-400 text-sm">{card.title}</p>
                <p className={`text-2xl font-black ${card.color}`}>{card.value}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* MAIN CHART */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-2xl p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-black text-white">{t("monthlyEvolution")}</h2>
          <div className="flex gap-2">
            {(["revenue", "orders", "expenses"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveChart(tab)}
                className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all ${
                  activeChart === tab
                    ? "bg-cyan-500/20 text-cyan-400 border-cyan-500/30"
                    : "bg-white/5 text-gray-400 border-white/10 hover:border-white/20"
                }`}
              >
                {tab === "revenue" ? t("revenue") : tab === "orders" ? t("orders") : t("expenses")}
              </button>
            ))}
          </div>
        </div>
        <div className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={reportsData}>
              <defs>
                <linearGradient id="colorMain" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={activeChart === "revenue" ? "#06b6d4" : activeChart === "orders" ? "#8b5cf6" : "#f59e0b"} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={activeChart === "revenue" ? "#06b6d4" : activeChart === "orders" ? "#8b5cf6" : "#f59e0b"} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="month" stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey={activeChart}
                stroke={activeChart === "revenue" ? "#06b6d4" : activeChart === "orders" ? "#8b5cf6" : "#f59e0b"}
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorMain)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* BOTTOM CHARTS */}
      <div className="grid grid-cols-3 gap-6">

        {/* BAR CHART */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="col-span-2 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-2xl p-6"
        >
          <h2 className="text-xl font-black text-white mb-6">{t("revenueVsExpenses")}</h2>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={reportsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ color: "#94a3b8", fontSize: 12 }} />
                <Bar dataKey="revenue"  name={t("revenue")}  fill="#06b6d4" radius={[8, 8, 0, 0]} />
                <Bar dataKey="expenses" name={t("expenses")} fill="#f59e0b" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* PIE CHART */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-2xl p-6"
        >
          <h2 className="text-xl font-black text-white mb-6">{t("distribution")}</h2>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData.map((item) => ({ ...item, name: t(item.name as any) }))}
                  cx="50%"
                  cy="45%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ color: "#94a3b8", fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* LINE CHART */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="col-span-3 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-2xl p-6"
        >
          <h2 className="text-xl font-black text-white mb-6">{t("clientsReturnsEvolution")}</h2>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={reportsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ color: "#94a3b8", fontSize: 12 }} />
                <Line type="monotone" dataKey="clients" name={t("clients")} stroke="#10b981" strokeWidth={3} dot={{ fill: "#10b981", r: 5 }} />
                <Line type="monotone" dataKey="returns" name={t("returns")} stroke="#f43f5e" strokeWidth={3} dot={{ fill: "#f43f5e", r: 5 }} strokeDasharray="5 5" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

      </div>
      </>
      )}
    </div>
  );
};

export default Reports;