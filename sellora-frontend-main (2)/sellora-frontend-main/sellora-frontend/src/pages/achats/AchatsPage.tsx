import { useState, useEffect } from "react";
import {
  Plus, X, ShoppingCart, CheckCircle, Clock, TrendingUp,
  Package, Trash2, Pencil, FileDown, Eye, Search,
  CalendarDays,
} from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

import { achatsApi, productsApi, suppliersApi } from "../../services/api";
import type { Achat } from "../../features/achats/types/achat.types";

// ─── Types ────────────────────────────────────────────────────────────────────
type AchatStatut = "EN_ATTENTE" | "RECU";
type FormItem = {
  produitId: string;
  quantite: number;
  prixAchat: number;
};

// ─── Stat Card ────────────────────────────────────────────────────────────────
const StatCard = ({
  icon, label, value, gradient, glow,
}: {
  icon: React.ReactNode; label: string; value: string | number; gradient: string; glow: string;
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

// ─── PDF Export ───────────────────────────────────────────────────────────────
const exportAchatPDF = async (achat: Achat) => {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF();

  const cyan:  [number, number, number] = [6, 182, 212];
  const dark:  [number, number, number] = [8, 16, 40];
  const navy:  [number, number, number] = [15, 23, 50];
  const white: [number, number, number] = [255, 255, 255];
  const gray:  [number, number, number] = [156, 163, 175];

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  doc.setFillColor(...dark);  doc.rect(0, 0, pageW, pageH, "F");
  doc.setFillColor(...cyan);  doc.rect(0, 0, pageW, 40, "F");
  doc.setTextColor(...dark);  doc.setFontSize(22); doc.setFont("helvetica", "bold");
  doc.text("SELLORA", 14, 26);
  doc.setFontSize(10); doc.setFont("helvetica", "normal");
  doc.text("Bon d'achat", pageW - 14, 26, { align: "right" });

  doc.setFontSize(26); doc.setFont("helvetica", "bold");
  doc.setTextColor(...white); doc.text("BON D'ACHAT", 14, 62);
  doc.setFontSize(13); doc.setTextColor(...cyan);
  doc.text(achat.reference ?? `ACH-${achat.id}`, 14, 75);
  doc.setFontSize(10); doc.setTextColor(...gray);
  doc.text(`Date : ${achat.dateAchat}`, pageW - 14, 62, { align: "right" });
  doc.text(`Statut : ${achat.statut === "RECU" ? "Reçu" : "En Attente"}`, pageW - 14, 74, { align: "right" });

  doc.setDrawColor(...cyan); doc.setLineWidth(0.5); doc.line(14, 84, pageW - 14, 84);

  doc.setFillColor(...navy); doc.roundedRect(14, 91, pageW - 28, 30, 4, 4, "F");
  doc.setFontSize(9); doc.setTextColor(...gray); doc.text("FOURNISSEUR", 22, 103);
  doc.setFontSize(13); doc.setFont("helvetica", "bold"); doc.setTextColor(...white);
  doc.text(achat.fournisseurName, 22, 114);

  const tableTop = 135;
  doc.setFillColor(...cyan); doc.roundedRect(14, tableTop, pageW - 28, 12, 2, 2, "F");
  doc.setFontSize(9); doc.setFont("helvetica", "bold"); doc.setTextColor(...dark);
  doc.text("PRODUIT", 22, tableTop + 8.5);
  doc.text("QTÉ", 105, tableTop + 8.5);
  doc.text("PRIX ACHAT", 125, tableTop + 8.5);
  doc.text("SOUS-TOTAL", pageW - 18, tableTop + 8.5, { align: "right" });

  let rowY = tableTop + 13;
  achat.items.forEach((item, i) => {
    doc.setFillColor(i % 2 === 0 ? 15 : 12, i % 2 === 0 ? 23 : 18, i % 2 === 0 ? 50 : 42);
    doc.rect(14, rowY, pageW - 28, 13, "F");
    doc.setFont("helvetica", "normal"); doc.setTextColor(...white); doc.setFontSize(9);
    doc.text(item.produitName, 22, rowY + 9);
    doc.text(String(item.quantite), 105, rowY + 9);
    doc.text(`${item.prixAchat} DH`, 125, rowY + 9);
    doc.text(`${item.sousTotal} DH`, pageW - 18, rowY + 9, { align: "right" });
    rowY += 13;
  });

  const sumY = rowY + 10;
  doc.setFillColor(...navy); doc.roundedRect(pageW - 90, sumY, 76, 28, 4, 4, "F");
  doc.setFontSize(9); doc.setTextColor(...gray); doc.text("TOTAL", pageW - 82, sumY + 11);
  doc.setFontSize(16); doc.setFont("helvetica", "bold"); doc.setTextColor(...cyan);
  doc.text(`${achat.total} DH`, pageW - 18, sumY + 22, { align: "right" });

  const bc: [number, number, number] = achat.statut === "RECU" ? [34, 197, 94] : [234, 179, 8];
  doc.setFillColor(...bc); doc.setTextColor(10, 20, 40); doc.setFontSize(10); doc.setFont("helvetica", "bold");
  const lbl = achat.statut === "RECU" ? "REÇU" : "EN ATTENTE";
  const bw = doc.getTextWidth(lbl) + 16;
  doc.roundedRect(14, sumY + 4, bw, 12, 3, 3, "F");
  doc.text(lbl, 14 + bw / 2, sumY + 12, { align: "center" });

  doc.setFillColor(...cyan); doc.rect(0, pageH - 18, pageW, 18, "F");
  doc.setFontSize(9); doc.setFont("helvetica", "normal"); doc.setTextColor(...dark);
  doc.text("Sellora — Gestion de stock intelligente", pageW / 2, pageH - 7, { align: "center" });

  doc.save(`achat-${achat.reference ?? achat.id}.pdf`);
  toast.success(`Achat ${achat.reference ?? achat.id} exporté en PDF`);
};

// ─────────────────────────────────────────────────────────────────────────────

const selectCls = "w-full h-14 rounded-2xl bg-[#0f172a] border border-white/10 px-4 text-white outline-none focus:border-cyan-500/40 transition-colors";
const inputCls  = "w-full h-12 rounded-2xl bg-white/5 border border-white/10 px-4 text-white outline-none focus:border-cyan-500/40 transition-colors text-sm";
const selectStyle = {
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
  backgroundRepeat: "no-repeat" as const,
  backgroundPosition: "right 16px center" as const,
};

export default function AchatsPage() {
  const [achats, setAchats] = useState<Achat[]>([]);
  const [productsData, setProductsData] = useState<{id:number;name:string;price:number}[]>([]);
  const [suppliersData, setSuppliersData] = useState<{id:number;company:string}[]>([]);
  useEffect(() => {
    achatsApi.getAll().then(setAchats).catch(() => {});
    productsApi.getAll().then(setProductsData).catch(() => {});
    suppliersApi.getAll().then(d => setSuppliersData(d)).catch(() => {});
  }, []);
  const [search, setSearch]               = useState("");
  const [showModal, setShowModal]         = useState(false);
  const [showDetails, setShowDetails]     = useState(false);
  const [selectedAchat, setSelectedAchat] = useState<Achat | null>(null);
  const [isEditing, setIsEditing]         = useState(false);

  // form state
  const [selectedSupplier, setSelectedSupplier] = useState("");
  const [dateAchat, setDateAchat]               = useState(new Date().toISOString().slice(0, 16));
  const [statut, setStatut]                     = useState<AchatStatut>("EN_ATTENTE");
  const [formItems, setFormItems]               = useState<FormItem[]>([
    { produitId: "", quantite: 1, prixAchat: 0 },
  ]);

  // ── stats ──────────────────────────────────────────────────────────
  const totalAchats    = achats.reduce((s, a) => s + a.total, 0);
  const totalRecu      = achats.filter((a) => a.statut === "RECU").length;
  const totalEnAttente = achats.filter((a) => a.statut === "EN_ATTENTE").length;
  const totalProduits  = achats.reduce((s, a) => s + a.items.reduce((acc, i) => acc + i.quantite, 0), 0);

  const filteredAchats = achats.filter((a) =>
    a.fournisseurName.toLowerCase().includes(search.toLowerCase()) ||
    (a.reference ?? "").toLowerCase().includes(search.toLowerCase())
  );

  // ── computed total ─────────────────────────────────────────────────
  const computedTotal = formItems.reduce((acc, item) => {
    const price = item.prixAchat > 0
      ? item.prixAchat
      : productsData.find((p) => String(p.id) === item.produitId)?.price ?? 0;
    return acc + price * item.quantite;
  }, 0);

  // ── item helpers ───────────────────────────────────────────────────
  const updateFormItem = (idx: number, field: keyof FormItem, val: string) => {
    setFormItems((prev) => prev.map((item, i) => {
      if (i !== idx) return item;
      if (field === "produitId") {
        const prod = productsData.find((p) => String(p.id) === val);
        return { ...item, produitId: val, prixAchat: prod?.price ?? 0 };
      }
return {
  ...item,
  [field]: Number(val),
};    }));
  };

  const addItemRow    = () => setFormItems((p) => [...p, { produitId: "", quantite: 1, prixAchat: 0 }]);
  const removeItemRow = (idx: number) => setFormItems((p) => p.filter((_, i) => i !== idx));

  // ── reset ──────────────────────────────────────────────────────────
  const resetForm = () => {
    setSelectedSupplier("");
    setDateAchat(new Date().toISOString().slice(0, 16));
    setStatut("EN_ATTENTE");
    setFormItems([{ produitId: "", quantite: 1, prixAchat: 0 }]);
  };

// ── add ────────────────────────────────────────────────────────────
const handleAdd = async () => {
  if (!selectedSupplier) { toast.error("Choisissez un fournisseur"); return; }
  if (formItems.some((i) => !i.produitId)) { toast.error("Choisissez un produit pour chaque ligne"); return; }

  try {
    const created = await achatsApi.create({
      fournisseurId: Number(selectedSupplier),
      items: formItems.map((item) => ({
        produitId: Number(item.produitId),
        quantite: item.quantite,
        prixAchat: item.prixAchat > 0 ? item.prixAchat
          : productsData.find((p) => String(p.id) === item.produitId)?.price ?? 0,
      })),
    });
    setAchats([created, ...achats]);
    toast.success("Achat ajouté ✓");
    setShowModal(false);
    resetForm();
  } catch {
    toast.error("Erreur lors de l'ajout");
  }
};

// ── update ─────────────────────────────────────────────────────────
const handleUpdate = async () => {
  if (!selectedAchat || !selectedSupplier) return;
  if (formItems.some((i) => !i.produitId)) { toast.error("Choisissez un produit pour chaque ligne"); return; }

  try {
    const updated = await achatsApi.updateStatut(selectedAchat.id, statut);
    setAchats(achats.map((a) => a.id === selectedAchat.id ? { ...a, ...updated } : a));
    toast.success("Achat modifié ✓");
    setShowModal(false); setIsEditing(false); setSelectedAchat(null); resetForm();
  } catch {
    toast.error("Erreur modification");
  }
};

  const handleDelete = async (id: number) => {
    if (!window.confirm("Supprimer cet achat ?")) return;
    try {
      await achatsApi.delete(id);
      setAchats(prev => prev.filter(a => a.id !== id));
      toast.success("Achat supprimé ✓");
    } catch { toast.error("Erreur suppression"); }
  };

  const openEdit = (achat: Achat) => {
    setSelectedAchat(achat);
    setSelectedSupplier(String(achat.fournisseurId));
    setDateAchat(achat.dateAchat.replace(" ", "T"));
    setStatut(achat.statut as AchatStatut);
    setFormItems(achat.items.map((item) => ({
      produitId: String(item.produitId),
      quantite: item.quantite,
      prixAchat: item.prixAchat,
    })));
    setIsEditing(true);
    setShowModal(true);
  };

  // ── inline form body ───────────────────────────────────────────────
  const formBody = (
    <div className="flex-1 overflow-y-auto p-6 space-y-5">

      {/* Fournisseur */}
      <div>
        <label className="text-gray-300 text-sm block mb-2">Fournisseur *</label>
        <select value={selectedSupplier} onChange={(e) => setSelectedSupplier(e.target.value)}
          className={selectCls} style={selectStyle}>
          <option value="" style={{ backgroundColor: "#0f172a" }}>Choisir fournisseur</option>
          {suppliersData.map((s) => (
            <option key={s.id} value={String(s.id)} style={{ backgroundColor: "#0f172a", color: "#fff" }}>
              {s.company}
            </option>
          ))}
        </select>
      </div>

      {/* Date achat */}
      <div>
        <label className="text-gray-300 text-sm block mb-2">Date d'achat</label>
        <div className="flex items-center bg-white/5 border border-white/10 rounded-2xl px-4 h-14 focus-within:border-cyan-500/40 transition-colors">
          <CalendarDays size={18} className="text-cyan-400 flex-shrink-0 mr-3" />
          <input
            type="datetime-local"
            value={dateAchat}
            onChange={(e) => setDateAchat(e.target.value)}
            className="bg-transparent outline-none w-full text-white text-sm"
          />
        </div>
      </div>

      {/* Statut */}
      <div>
        <label className="text-gray-300 text-sm block mb-2">Statut</label>
        <div className="grid grid-cols-2 gap-3">
          {([
            { val: "EN_ATTENTE", label: "En attente", icon: <Clock size={15} />,       active: "border-yellow-500/60 bg-yellow-500/20 text-yellow-300",  inactive: "border-yellow-500/20 bg-yellow-500/5 text-gray-400" },
            { val: "RECU",       label: "Reçu",       icon: <CheckCircle size={15} />, active: "border-emerald-500/60 bg-emerald-500/20 text-emerald-300", inactive: "border-emerald-500/20 bg-emerald-500/5 text-gray-400" },
          ] as const).map(({ val, label, icon, active, inactive }) => (
            <button key={val} onClick={() => setStatut(val)}
              className={`rounded-2xl border py-3 text-sm font-bold transition-all flex items-center justify-center gap-2 ${statut === val ? active : inactive}`}>
              {icon} {label}
            </button>
          ))}
        </div>
      </div>

      {/* Produits multi-lignes */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-gray-300 text-sm font-semibold">Produits *</label>
          <button onClick={addItemRow}
            className="h-8 px-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-xs flex items-center gap-1 hover:bg-cyan-500/20 transition-colors">
            <Plus size={13} /> Ajouter ligne
          </button>
        </div>

        <div className="space-y-3">
          {formItems.map((item, idx) => {
            const prod = productsData.find((p) => String(p.id) === item.produitId);
            const sous = (item.prixAchat > 0 ? item.prixAchat : prod?.price ?? 0) * item.quantite;
            return (
              <div key={idx} className="rounded-2xl bg-white/5 border border-white/10 p-3 space-y-2">
                {/* Produit select */}
                <select value={item.produitId} onChange={(e) => updateFormItem(idx, "produitId", e.target.value)}
                  className="w-full h-11 rounded-xl bg-[#0f172a] border border-white/10 px-3 text-white text-sm outline-none focus:border-cyan-500/40 transition-colors"
                  style={selectStyle}>
                  <option value="" style={{ backgroundColor: "#0f172a" }}>Choisir produit</option>
                  {productsData.map((p) => (
                    <option key={p.id} value={String(p.id)} style={{ backgroundColor: "#0f172a", color: "#fff" }}>
                      {p.name}
                    </option>
                  ))}
                </select>

                <div className="grid grid-cols-[1fr_1fr_36px] gap-2 items-center">
                  {/* Quantité */}
                  <div>
                    <p className="text-gray-500 text-xs mb-1">Quantité</p>
                    <input type="number" min="1" value={item.quantite}
                      onChange={(e) => updateFormItem(idx, "quantite", e.target.value)}
                      className={inputCls} />
                  </div>
                  {/* Prix achat */}
                  <div>
                    <p className="text-gray-500 text-xs mb-1">
                      Prix achat (DH)
                      {prod && <span className="text-cyan-500 ml-1">défaut: {prod.price}</span>}
                    </p>
                    <input type="number" min="0" value={item.prixAchat}
                      onChange={(e) => updateFormItem(idx, "prixAchat", e.target.value)}
                      className={inputCls} />
                  </div>
                  {/* Remove */}
                  <button onClick={() => removeItemRow(idx)} disabled={formItems.length === 1}
                    className="w-9 h-9 mt-5 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-300 hover:bg-red-500/20 transition-colors disabled:opacity-30">
                    <X size={14} />
                  </button>
                </div>

                {/* Sous-total ligne */}
                {item.produitId && (
                  <div className="flex justify-between items-center px-2 pt-1 border-t border-white/5">
                    <span className="text-gray-500 text-xs">Sous-total</span>
                    <span className="text-cyan-300 text-sm font-bold">{sous.toLocaleString()} DH</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Total calculé */}
      <div className="rounded-2xl bg-cyan-500/10 border border-cyan-500/20 px-5 py-4">
        <p className="text-gray-400 text-xs mb-1">Total calculé</p>
        <p className="text-cyan-300 text-2xl font-black">{computedTotal.toLocaleString()} DH</p>
      </div>
    </div>
  );

  return (
    <div className="p-8 space-y-8">

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-black text-white">Achats</h1>
          <p className="text-gray-400 mt-2">Gestion des achats fournisseurs</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
          onClick={() => { resetForm(); setIsEditing(false); setSelectedAchat(null); setShowModal(true); }}
          className="h-14 px-6 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold flex items-center gap-3 shadow-2xl"
        >
          <Plus size={20} /> Nouvel Achat
        </motion.button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-4 gap-5">
        <StatCard icon={<TrendingUp size={26} />} label="Total Achats" value={`${totalAchats.toLocaleString()} DH`}
          gradient="bg-gradient-to-br from-cyan-600/30 to-blue-700/20 border-cyan-500/20" glow="0 0 30px rgba(6,182,212,0.15)" />
        <StatCard icon={<CheckCircle size={26} />} label="Reçus" value={totalRecu}
          gradient="bg-gradient-to-br from-emerald-600/30 to-teal-700/20 border-emerald-500/20" glow="0 0 30px rgba(16,185,129,0.15)" />
        <StatCard icon={<Clock size={26} />} label="En Attente" value={totalEnAttente}
          gradient="bg-gradient-to-br from-amber-600/30 to-orange-700/20 border-amber-500/20" glow="0 0 30px rgba(245,158,11,0.15)" />
        <StatCard icon={<Package size={26} />} label="Produits Achetés" value={totalProduits}
          gradient="bg-gradient-to-br from-violet-600/30 to-purple-700/20 border-violet-500/20" glow="0 0 30px rgba(139,92,246,0.15)" />
      </div>

      {/* SEARCH */}
      <div className="relative">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher par fournisseur ou référence..."
          className="w-full h-14 rounded-2xl bg-white/5 border border-white/10 pl-14 pr-5 outline-none text-white placeholder:text-gray-500 focus:border-cyan-500/40 transition-colors" />
      </div>

      {/* TABLE */}
      <div className="rounded-3xl overflow-hidden border border-white/10 bg-white/5">
        <div className="grid grid-cols-[70px_1.2fr_1.4fr_1fr_1fr_1fr_1fr_1.4fr] gap-3 px-6 py-4 bg-white/5 text-gray-400 font-semibold text-xs uppercase tracking-wider border-b border-white/10">
          <div>Image</div><div>Référence</div><div>Fournisseur</div>
          <div>Produits</div><div>Total</div><div>Date</div><div>Statut</div><div>Actions</div>
        </div>

        {filteredAchats.map((achat, idx) => (
          <motion.div key={achat.id}
            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.03 }}
            className="grid grid-cols-[70px_1.2fr_1.4fr_1fr_1fr_1fr_1fr_1.4fr] gap-3 px-6 py-4 border-b border-white/5 text-white items-center hover:bg-white/[0.03] transition-colors"
          >
            <div>
              <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center"><ShoppingCart size={16} className="text-gray-500" /></div>
            </div>
            <div className="text-cyan-400 font-mono text-sm font-bold">{achat.reference ?? `ACH-${achat.id}`}</div>
            <div className="font-semibold text-sm">{achat.fournisseurName}</div>
            <div className="text-gray-400 text-xs">
              {achat.items.length === 1
                ? achat.items[0].produitName
                : `${achat.items.length} produits`}
            </div>
            <div className="text-cyan-300 font-bold text-sm">{achat.total.toLocaleString()} DH</div>
            <div className="text-gray-400 text-sm">{achat.dateAchat.split(" ")[0]}</div>
            <div>
              <span className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border ${
                achat.statut === "RECU"
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/20"
                  : "bg-yellow-500/20 text-yellow-300 border-yellow-500/20"
              }`}>
                {achat.statut === "RECU" ? "Reçu" : "En Attente"}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button onClick={() => { setSelectedAchat(achat); setShowDetails(true); }}
                className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-300 hover:scale-110 transition" title="Détails">
                <Eye size={14} /></button>
              <button onClick={() => openEdit(achat)}
                className="w-9 h-9 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-300 hover:scale-110 transition" title="Modifier">
                <Pencil size={14} /></button>
              <button onClick={() => exportAchatPDF(achat)}
                className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-300 hover:scale-110 transition" title="PDF">
                <FileDown size={14} /></button>
              <button onClick={() => handleDelete(achat.id)}
                className="w-9 h-9 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-300 hover:scale-110 transition" title="Supprimer">
                <Trash2 size={14} /></button>
            </div>
          </motion.div>
        ))}

        {filteredAchats.length === 0 && (
          <div className="py-16 text-center">
            <ShoppingCart size={36} className="text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500">Aucun achat trouvé</p>
          </div>
        )}
      </div>

      {/* ── DETAILS MODAL ──────────────────────────────────────────── */}
      {showDetails && selectedAchat && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-5">
          <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg rounded-3xl bg-[#081028] border border-white/10 flex flex-col max-h-[85vh]">
            <div className="flex items-center justify-between p-6 border-b border-white/10 flex-shrink-0">
              <h2 className="text-xl font-black text-white">Détails achat</h2>
              <button onClick={() => setShowDetails(false)} className="text-gray-400 hover:text-white"><X size={20} /></button>
            </div>

            {/* scrollable body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-3">
              {[
                { l: "Référence",   v: selectedAchat.reference ?? `ACH-${selectedAchat.id}`, c: "text-cyan-300" },
                { l: "Fournisseur", v: selectedAchat.fournisseurName, c: "text-white" },
                { l: "Date",        v: selectedAchat.dateAchat,       c: "text-gray-300" },
                { l: "Total",       v: `${selectedAchat.total.toLocaleString()} DH`, c: "text-cyan-300" },
                { l: "Statut",      v: selectedAchat.statut === "RECU" ? "Reçu" : "En Attente",
                  c: selectedAchat.statut === "RECU" ? "text-emerald-300" : "text-yellow-300" },
              ].map(({ l, v, c }) => (
                <div key={l} className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-gray-400 text-sm">{l}</span>
                  <span className={`font-bold text-sm ${c}`}>{v}</span>
                </div>
              ))}

              {/* Items table */}
              <div className="mt-4">
                <p className="text-gray-400 text-sm font-semibold mb-3">Produits achetés</p>
                <div className="rounded-2xl overflow-hidden border border-white/10">
                  <div className="grid grid-cols-4 px-4 py-2 bg-white/5 text-gray-500 text-xs font-semibold uppercase">
                    <div>Produit</div><div className="text-center">Qté</div>
                    <div className="text-center">Prix achat</div><div className="text-right">Sous-total</div>
                  </div>
                  {selectedAchat.items.map((item, i) => (
                    <div key={item.id} className={`grid grid-cols-4 px-4 py-3 text-sm ${i % 2 === 0 ? "" : "bg-white/[0.02]"}`}>
                      <span className="text-white font-semibold">{item.produitName}</span>
                      <span className="text-center text-gray-300">{item.quantite}</span>
                      <span className="text-center text-gray-300">{item.prixAchat} DH</span>
                      <span className="text-right text-cyan-300 font-bold">{item.sousTotal} DH</span>
                    </div>
                  ))}
                  <div className="grid grid-cols-4 px-4 py-3 bg-cyan-500/10 border-t border-cyan-500/20">
                    <span className="col-span-3 text-gray-400 text-sm font-semibold">Total</span>
                    <span className="text-right text-cyan-300 font-black">{selectedAchat.total.toLocaleString()} DH</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-white/10 flex-shrink-0">
              <button onClick={() => exportAchatPDF(selectedAchat)}
                className="w-full h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-semibold flex items-center justify-center gap-2 hover:bg-emerald-500/20 transition">
                <FileDown size={18} /> Exporter PDF
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* ── ADD / EDIT MODAL ───────────────────────────────────────── */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-5">
          <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-xl max-h-[90vh] overflow-hidden rounded-3xl bg-[#081028] border border-white/10 flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-white/10 flex-shrink-0">
              <h2 className="text-2xl font-black text-white">
                {isEditing ? "Modifier Achat" : "Nouvel Achat"}
              </h2>
              <button onClick={() => { setShowModal(false); setIsEditing(false); setSelectedAchat(null); resetForm(); }}
                className="text-gray-400 hover:text-white"><X size={22} /></button>
            </div>

            {formBody}

            <div className="p-6 border-t border-white/10 flex-shrink-0">
              <button onClick={isEditing ? handleUpdate : handleAdd}
                className={`w-full h-14 rounded-2xl text-white font-bold ${
                  isEditing ? "bg-gradient-to-r from-violet-500 to-purple-600" : "bg-gradient-to-r from-cyan-500 to-blue-600"
                }`}>
                {isEditing ? "Enregistrer les modifications" : "Ajouter l'achat"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}