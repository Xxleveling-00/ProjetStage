import { useState, useEffect } from "react";
import {
  Search, Plus, Pencil, Trash2, Eye, X, FileDown,
} from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

import { ventesApi, clientsApi, productsApi } from "../../services/api";
import type { Vente, VenteStatut } from "../../features/ventes/types/vente.types";
import type { Client } from "../../features/clients/types/client.types";
import VentesStats from "../../features/ventes/components/VentesStats";

// ─── PDF Export ───────────────────────────────────────────────────────────────
const exportVentePDF = async (vente: Vente) => {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF();
  const cyan:  [number, number, number] = [6, 182, 212];
  const dark:  [number, number, number] = [8, 16, 40];
  const navy:  [number, number, number] = [15, 23, 50];
  const white: [number, number, number] = [255, 255, 255];
  const gray:  [number, number, number] = [156, 163, 175];
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  doc.setFillColor(...dark); doc.rect(0, 0, pageW, pageH, "F");
  doc.setFillColor(...cyan); doc.rect(0, 0, pageW, 40, "F");
  doc.setTextColor(...dark); doc.setFontSize(22); doc.setFont("helvetica", "bold");
  doc.text("SELLORA", 14, 26);
  doc.setFontSize(10); doc.setFont("helvetica", "normal");
  doc.text("Bon de vente", pageW - 14, 26, { align: "right" });
  doc.setFontSize(26); doc.setFont("helvetica", "bold");
  doc.setTextColor(...white); doc.text("BON DE VENTE", 14, 62);
  doc.setFontSize(13); doc.setTextColor(...cyan); doc.text(`#${vente.id}`, 14, 75);
  doc.setFontSize(10); doc.setTextColor(...gray);
  doc.text(`Date : ${vente.date_vente}`, pageW - 14, 62, { align: "right" });
  doc.text(`Statut : ${vente.statut}`, pageW - 14, 74, { align: "right" });
  doc.setDrawColor(...cyan); doc.setLineWidth(0.5); doc.line(14, 84, pageW - 14, 84);
  doc.setFillColor(...navy); doc.roundedRect(14, 91, pageW - 28, 30, 4, 4, "F");
  doc.setFontSize(9); doc.setTextColor(...gray); doc.text("CLIENT", 22, 103);
  doc.setFontSize(13); doc.setFont("helvetica", "bold"); doc.setTextColor(...white);
  doc.text(vente.client_name, 22, 114);
  const tableTop = 135;
  doc.setFillColor(...cyan); doc.roundedRect(14, tableTop, pageW - 28, 12, 2, 2, "F");
  doc.setFontSize(9); doc.setFont("helvetica", "bold"); doc.setTextColor(...dark);
  doc.text("PRODUIT", 22, tableTop + 8.5); doc.text("QTE", 105, tableTop + 8.5);
  doc.text("PRIX", 125, tableTop + 8.5); doc.text("SOUS-TOTAL", pageW - 18, tableTop + 8.5, { align: "right" });
  let rowY = tableTop + 13;
  vente.items.forEach((item, i) => {
    doc.setFillColor(i % 2 === 0 ? 15 : 12, i % 2 === 0 ? 23 : 18, i % 2 === 0 ? 50 : 42);
    doc.rect(14, rowY, pageW - 28, 13, "F");
    doc.setFont("helvetica", "normal"); doc.setTextColor(...white); doc.setFontSize(9);
    doc.text(item.produit_name, 22, rowY + 9); doc.text(String(item.quantite), 105, rowY + 9);
    doc.text(`${item.prix_unitaire} DH`, 125, rowY + 9);
    doc.text(`${item.sous_total} DH`, pageW - 18, rowY + 9, { align: "right" });
    rowY += 13;
  });
  const sumY = rowY + 10;
  doc.setFillColor(...navy); doc.roundedRect(pageW - 90, sumY, 76, 44, 4, 4, "F");
  doc.setFontSize(9); doc.setTextColor(...gray); doc.text("TOTAL", pageW - 82, sumY + 11);
  doc.setFontSize(16); doc.setFont("helvetica", "bold"); doc.setTextColor(...cyan);
  doc.text(`${vente.total} DH`, pageW - 18, sumY + 22, { align: "right" });
  doc.setFontSize(9); doc.setFont("helvetica", "normal"); doc.setTextColor(...gray);
  doc.text("RESTE", pageW - 82, sumY + 34);
  doc.setFontSize(12); doc.setFont("helvetica", "bold"); doc.setTextColor(239, 68, 68);
  doc.text(`${vente.res} DH`, pageW - 18, sumY + 43, { align: "right" });
  doc.setFillColor(...cyan); doc.rect(0, pageH - 18, pageW, 18, "F");
  doc.setFontSize(9); doc.setFont("helvetica", "normal"); doc.setTextColor(...dark);
  doc.text("Sellora — Gestion de stock intelligente", pageW / 2, pageH - 7, { align: "center" });
  doc.save(`vente-${vente.id}.pdf`);
  toast.success(`Vente #${vente.id} exportee en PDF`);
};

// ─── Types ────────────────────────────────────────────────────────────────────
type FormItem = { produitId: number; produit_name: string; quantite: number; prix_unitaire: number };
type FormState = { clientId: number; client_name: string; date_vente: string; statut: VenteStatut; res: number; items: FormItem[] };

const emptyForm: FormState = {
  clientId: 0, client_name: "", date_vente: new Date().toISOString().slice(0, 16),
  statut: "PENDING", res: 0, items: [{ produitId: 0, produit_name: "", quantite: 1, prix_unitaire: 0 }],
};

const inputCls = "w-full h-14 rounded-2xl bg-white/5 border border-white/10 px-5 text-white outline-none focus:border-cyan-500/40 transition-colors";
const selectCls = "w-full h-14 rounded-2xl bg-[#0f172a] border border-white/10 px-5 text-white outline-none focus:border-cyan-500/40 transition-colors";

const Ventes = () => {
  const [ventes,   setVentes]   = useState<Vente[]>([]);
  const [clients,  setClients]  = useState<Client[]>([]);
  const [products, setProducts] = useState<{id:number;name:string;price:number}[]>([]);

  useEffect(() => {
    ventesApi.getAll().then(setVentes).catch(() => {});
    clientsApi.getAll().then(setClients).catch(() => {});
    productsApi.getAll().then(setProducts).catch(() => {});
  }, []);

  const [search,         setSearch]         = useState("");
  const [showDetails,    setShowDetails]    = useState(false);
  const [showAddModal,   setShowAddModal]   = useState(false);
  const [showEditModal,  setShowEditModal]  = useState(false);
  const [selectedVente,  setSelectedVente]  = useState<Vente | null>(null);
  const [formData,       setFormData]       = useState<FormState>({ ...emptyForm });
  const [isSubmitting,   setIsSubmitting]   = useState(false);

  const totalRevenue    = ventes.reduce((acc, v) => acc + v.total, 0);
  const completedVentes = ventes.filter((v) => v.statut === "COMPLETED").length;
  const pendingVentes   = ventes.filter((v) => v.statut === "PENDING").length;

  const filteredVentes = ventes.filter(
    (v) => v.client_name.toLowerCase().includes(search.toLowerCase()) || String(v.id).includes(search)
  );

  const calcTotal = (items: FormItem[]) => items.reduce((acc, i) => acc + i.quantite * i.prix_unitaire, 0);

  const updateItem = (idx: number, field: keyof FormItem, val: string) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.map((item, i) => {
        if (i !== idx) return item;
        if (field === "produitId") {
          const prod = products.find((p) => p.id === Number(val));
          return { ...item, produitId: Number(val), produit_name: prod?.name ?? "", prix_unitaire: prod?.price ?? 0 };
        }
        if (field === "produit_name") return { ...item, produit_name: val };
        return { ...item, [field]: Number(val) };
      }),
    }));
  };

  const addItemRow    = () => setFormData((prev) => ({ ...prev, items: [...prev.items, { produitId: 0, produit_name: "", quantite: 1, prix_unitaire: 0 }] }));
  const removeItemRow = (idx: number) => setFormData((prev) => ({ ...prev, items: prev.items.filter((_, i) => i !== idx) }));

  const handleDelete = async (id: number) => {
    if (!window.confirm("Supprimer cette vente ?")) return;
    try { await ventesApi.delete(id); setVentes(prev => prev.filter(v => v.id !== id)); toast.success("Vente supprimée ✓"); }
    catch { toast.error("Erreur suppression"); }
  };

  // ── Add ────────────────────────────────────────────────────────────
  const handleAdd = async () => {
    if (!formData.clientId) { toast.error("Choisissez un client"); return; }
    if (formData.items.some((i) => !i.produitId)) { toast.error("Choisissez un produit pour chaque ligne"); return; }
    setIsSubmitting(true);
    try {
      const created = await ventesApi.create({
        clientId: formData.clientId,
        res: formData.res,
        items: formData.items.map((item) => ({
          produitId: item.produitId,
          quantite: item.quantite,
          prixUnitaire: item.prix_unitaire,
        })),
      });
      setVentes(prev => [created, ...prev]);
      toast.success("Vente ajoutee ✓");
      setShowAddModal(false);
      setFormData({ ...emptyForm });
    } catch {
      toast.error("Erreur lors de l'ajout");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Edit (statut only) ─────────────────────────────────────────────
  const handleEdit = async () => {
    if (!selectedVente) return;
    setIsSubmitting(true);
    try {
      const updated = await ventesApi.updateStatut(selectedVente.id, formData.statut);
      setVentes(prev => prev.map(v => v.id === selectedVente.id ? { ...v, ...updated } : v));
      toast.success("Statut modifie ✓");
      setShowEditModal(false);
      setSelectedVente(null);
    } catch {
      toast.error("Erreur modification");
    } finally {
      setIsSubmitting(false);
    }
  };

  const statutBadge = (statut: VenteStatut) => ({ COMPLETED: "bg-green-500/20 text-green-300", PENDING: "bg-yellow-500/20 text-yellow-300", CANCELLED: "bg-red-500/20 text-red-300" }[statut]);

  // ── Form body ──────────────────────────────────────────────────────
  const formBody = (
    <div className="flex-1 overflow-y-auto p-6 space-y-5">

      {/* Client selector */}
      <div>
        <label className="text-gray-300 text-sm block mb-2">Client *</label>
        <select value={formData.clientId} onChange={(e) => {
          const c = clients.find(c => c.id === Number(e.target.value));
          setFormData(p => ({ ...p, clientId: Number(e.target.value), client_name: c ? `${c.prenom} ${c.nom}` : "" }));
        }} className={selectCls}>
          <option value={0} style={{ backgroundColor: "#0f172a" }}>-- Choisir client --</option>
          {clients.map(c => <option key={c.id} value={c.id} style={{ backgroundColor: "#0f172a", color: "#fff" }}>{c.prenom} {c.nom}</option>)}
        </select>
      </div>

      {/* Statut */}
      <div>
        <label className="text-gray-300 text-sm block mb-2">Statut</label>
        <select value={formData.statut} onChange={(e) => setFormData(p => ({ ...p, statut: e.target.value as VenteStatut }))} className={selectCls}>
          <option value="PENDING"   style={{ backgroundColor: "#0f172a", color: "#fff" }}>PENDING</option>
          <option value="COMPLETED" style={{ backgroundColor: "#0f172a", color: "#fff" }}>COMPLETED</option>
          <option value="CANCELLED" style={{ backgroundColor: "#0f172a", color: "#fff" }}>CANCELLED</option>
        </select>
      </div>

      {/* Reste */}
      <div>
        <label className="text-gray-300 text-sm block mb-2">Reste (DH)</label>
        <input type="number" value={formData.res} onChange={(e) => setFormData(p => ({ ...p, res: Number(e.target.value) }))} className={inputCls} />
      </div>

      {/* Produits */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-gray-300 text-sm font-semibold">Produits *</label>
          <button onClick={addItemRow} className="h-8 px-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-xs flex items-center gap-1 hover:bg-cyan-500/20 transition-colors">
            <Plus size={13} /> Ajouter ligne
          </button>
        </div>
        <div className="space-y-3">
          {formData.items.map((item, idx) => (
            <div key={idx} className="rounded-2xl bg-white/5 border border-white/10 p-3 space-y-2">
              <select value={item.produitId} onChange={(e) => updateItem(idx, "produitId", e.target.value)}
                className="w-full h-11 rounded-xl bg-[#0f172a] border border-white/10 px-3 text-white text-sm outline-none">
                <option value={0} style={{ backgroundColor: "#0f172a" }}>-- Choisir produit --</option>
                {products.map(p => <option key={p.id} value={p.id} style={{ backgroundColor: "#0f172a", color: "#fff" }}>{p.name}</option>)}
              </select>
              <div className="grid grid-cols-[1fr_1fr_36px] gap-2 items-center">
                <div>
                  <p className="text-gray-500 text-xs mb-1">Quantite</p>
                  <input type="number" min="1" value={item.quantite} onChange={(e) => updateItem(idx, "quantite", e.target.value)}
                    className="w-full h-11 rounded-xl bg-white/5 border border-white/10 px-3 text-white text-sm outline-none" />
                </div>
                <div>
                  <p className="text-gray-500 text-xs mb-1">Prix unitaire (DH)</p>
                  <input type="number" min="0" value={item.prix_unitaire} onChange={(e) => updateItem(idx, "prix_unitaire", e.target.value)}
                    className="w-full h-11 rounded-xl bg-white/5 border border-white/10 px-3 text-white text-sm outline-none" />
                </div>
                <button onClick={() => removeItemRow(idx)} disabled={formData.items.length === 1}
                  className="w-9 h-9 mt-5 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-300 hover:bg-red-500/20 transition-colors disabled:opacity-30">
                  <X size={14} />
                </button>
              </div>
              {item.produitId > 0 && (
                <div className="flex justify-between items-center px-2 pt-1 border-t border-white/5">
                  <span className="text-gray-500 text-xs">Sous-total</span>
                  <span className="text-cyan-300 text-sm font-bold">{(item.quantite * item.prix_unitaire).toLocaleString()} DH</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Total */}
      <div className="rounded-2xl bg-cyan-500/10 border border-cyan-500/20 px-5 py-4">
        <p className="text-gray-400 text-xs mb-1">Total calcule</p>
        <p className="text-cyan-300 text-2xl font-black">{calcTotal(formData.items).toLocaleString()} DH</p>
      </div>
    </div>
  );

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="text-4xl font-black text-white">Ventes</h1><p className="text-gray-400 mt-2">Gestion des ventes</p></div>
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
          onClick={() => { setFormData({ ...emptyForm }); setShowAddModal(true); }}
          className="h-14 px-6 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold flex items-center gap-3 shadow-2xl">
          <Plus size={20} /> Nouvelle vente
        </motion.button>
      </div>

      <VentesStats totalVentes={ventes.length} totalRevenue={totalRevenue} completedVentes={completedVentes} pendingVentes={pendingVentes} />

      <div className="mb-8 relative mt-8">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher par client ou ID..."
          className="w-full h-14 rounded-2xl bg-white/5 border border-white/10 pl-14 pr-5 outline-none text-white placeholder:text-gray-500" />
      </div>

      <div className="rounded-3xl overflow-hidden border border-white/10 bg-white/5 backdrop-blur-2xl">
        <div className="grid grid-cols-[0.6fr_1.8fr_1fr_1fr_0.8fr_1.2fr_1.5fr] gap-4 px-6 py-5 bg-white/5 text-gray-400 font-semibold border-b border-white/10 text-sm">
          <div>ID</div><div>Client</div><div>Total</div><div>Reste</div><div>Statut</div><div>Date</div><div>Actions</div>
        </div>
        {filteredVentes.map((vente) => (
          <motion.div key={vente.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="grid grid-cols-[0.6fr_1.8fr_1fr_1fr_0.8fr_1.2fr_1.5fr] gap-4 items-center px-6 py-5 border-b border-white/5 hover:bg-white/5 transition">
            <div className="text-gray-400 font-mono text-sm">#{vente.id}</div>
            <div><p className="text-white font-semibold">{vente.client_name}</p><p className="text-gray-500 text-xs">{vente.items.length} produit(s)</p></div>
            <div className="text-cyan-300 font-bold">{vente.total.toLocaleString()} DH</div>
            <div className={`font-bold ${vente.res > 0 ? "text-red-300" : "text-emerald-300"}`}>{vente.res.toLocaleString()} DH</div>
            <div><span className={`px-3 py-1.5 rounded-xl text-xs font-bold ${statutBadge(vente.statut)}`}>{vente.statut}</span></div>
            <div className="text-gray-400 text-sm">{vente.date_vente?.split("T")[0]}</div>
            <div className="flex items-center gap-2">
              <button onClick={() => { setSelectedVente(vente); setShowDetails(true); }}
                className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-300 hover:scale-110 transition"><Eye size={16} /></button>
              <button onClick={() => { setSelectedVente(vente); setFormData({ ...emptyForm, statut: vente.statut }); setShowEditModal(true); }}
                className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-300 hover:scale-110 transition"><Pencil size={16} /></button>
              <button onClick={() => exportVentePDF(vente)}
                className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-300 hover:scale-110 transition"><FileDown size={16} /></button>
              <button onClick={() => handleDelete(vente.id)}
                className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-300 hover:scale-110 transition"><Trash2 size={16} /></button>
            </div>
          </motion.div>
        ))}
        {filteredVentes.length === 0 && <div className="py-16 text-center text-gray-500">Aucune vente trouvee</div>}
      </div>

      {/* DETAILS MODAL */}
      {showDetails && selectedVente && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-5">
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg rounded-3xl bg-[#081028] border border-white/10 overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h2 className="text-2xl font-black text-white">Details vente #{selectedVente.id}</h2>
              <button onClick={() => setShowDetails(false)} className="text-gray-400 hover:text-white"><X size={22} /></button>
            </div>
            <div className="p-6 space-y-4">
              {[
                { label: "Client", value: selectedVente.client_name, color: "text-white" },
                { label: "Date",   value: selectedVente.date_vente?.split("T")[0], color: "text-gray-300" },
                { label: "Total",  value: `${selectedVente.total.toLocaleString()} DH`, color: "text-cyan-300" },
                { label: "Reste",  value: `${selectedVente.res.toLocaleString()} DH`, color: selectedVente.res > 0 ? "text-red-300" : "text-emerald-300" },
                { label: "Statut", value: selectedVente.statut, color: "text-white" },
              ].map(({ label, value, color }) => (
                <div key={label} className="flex items-center justify-between py-2 border-b border-white/5">
                  <span className="text-gray-400 text-sm">{label}</span>
                  <span className={`font-bold ${color}`}>{value}</span>
                </div>
              ))}
              <div className="mt-4">
                <p className="text-gray-400 text-sm font-semibold mb-3">Produits</p>
                <div className="space-y-2">
                  {selectedVente.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between bg-white/5 rounded-xl px-4 py-3">
                      <span className="text-white text-sm">{item.produit_name}</span>
                      <span className="text-gray-400 text-xs">{item.quantite} x {item.prix_unitaire} DH</span>
                      <span className="text-cyan-300 font-bold text-sm">{item.sous_total} DH</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-white/10">
              <button onClick={() => exportVentePDF(selectedVente)}
                className="w-full h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-semibold flex items-center justify-center gap-2 hover:bg-emerald-500/20 transition">
                <FileDown size={18} /> Exporter PDF
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* ADD MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-5">
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-xl max-h-[90vh] overflow-hidden rounded-3xl bg-[#081028] border border-white/10 flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h2 className="text-2xl font-black text-white">Nouvelle vente</h2>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-white"><X size={22} /></button>
            </div>
            {formBody}
            <div className="p-6 border-t border-white/10">
              <button onClick={handleAdd} disabled={isSubmitting}
                className="w-full h-14 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold disabled:opacity-60">
                {isSubmitting ? "En cours..." : "Enregistrer la vente"}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* EDIT MODAL */}
      {showEditModal && selectedVente && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-5">
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-3xl bg-[#081028] border border-white/10 overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h2 className="text-2xl font-black text-white">Modifier statut #{selectedVente.id}</h2>
              <button onClick={() => setShowEditModal(false)} className="text-gray-400 hover:text-white"><X size={22} /></button>
            </div>
            <div className="p-6">
              <label className="text-gray-300 text-sm block mb-2">Statut</label>
              <select value={formData.statut} onChange={(e) => setFormData(p => ({ ...p, statut: e.target.value as VenteStatut }))} className={selectCls}>
                <option value="PENDING"   style={{ backgroundColor: "#0f172a", color: "#fff" }}>PENDING</option>
                <option value="COMPLETED" style={{ backgroundColor: "#0f172a", color: "#fff" }}>COMPLETED</option>
                <option value="CANCELLED" style={{ backgroundColor: "#0f172a", color: "#fff" }}>CANCELLED</option>
              </select>
            </div>
            <div className="p-6 border-t border-white/10">
              <button onClick={handleEdit} disabled={isSubmitting}
                className="w-full h-14 rounded-2xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-bold disabled:opacity-60">
                {isSubmitting ? "En cours..." : "Modifier"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Ventes;
