import {
  Search, Plus, Trash2, Check, X,
  RotateCcw, Clock3, CheckCircle2, XCircle, FileText, Ban,
} from "lucide-react";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { returnsApi, productsApi, clientsApi, ventesApi } from "../../services/api";
import type { ReturnItem, ReturnStatus } from "../../features/returns/types/return.types";

const Returns = () => {
  const [returns,      setReturns]      = useState<ReturnItem[]>([]);
  const [productsData, setProductsData] = useState<{id:number;name:string;price:number}[]>([]);
  const [clients,      setClients]      = useState<{id:number;nom:string;prenom:string}[]>([]);
  const [ventes,       setVentes]       = useState<{id:number;clientName:string}[]>([]);

  useEffect(() => {
    returnsApi.getAll().then(setReturns).catch(() => {});
    productsApi.getAll().then(setProductsData).catch(() => {});
    clientsApi.getAll().then(setClients).catch(() => {});
    ventesApi.getAll().then(vs => setVentes(vs.map(v => ({ id: v.id, clientName: v.client_name })))).catch(() => {});
  }, []);

  const [search,    setSearch]    = useState("");
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    clientId:  0,
    venteId:   0,
    produitId: "",
    quantity:  1,
    reason:    "",
    note:      "",
  });

  const filteredReturns = returns.filter((item) =>
    `${item.client} ${item.product} ${item.reference}`.toLowerCase().includes(search.toLowerCase())
  );

  const pendingReturns  = returns.filter((r) => r.status === "PENDING").length;
  const approvedReturns = returns.filter((r) => r.status === "APPROVED").length;
  const refusedReturns  = returns.filter((r) => r.status === "REFUSED").length;
  const totalRefunds    = returns.filter((r) => r.status === "APPROVED").reduce((acc, item) => acc + item.amount, 0);

  const selectedProduct = productsData.find((p) => String(p.id) === formData.produitId);

  const handleDelete = async (id: number) => {
    try { await returnsApi.delete(id); setReturns(returns.filter(r => r.id !== id)); toast.success("Retour supprime"); }
    catch { toast.error("Erreur suppression"); }
  };

  const handleStatus = async (id: number, status: ReturnStatus) => {
    try {
      await returnsApi.updateStatus(id, status);
      setReturns(returns.map(item => item.id === id ? { ...item, status } : item));
      toast.success(status === "APPROVED" ? "Retour approuve" : "Retour refuse");
    } catch { toast.error("Erreur mise a jour"); }
  };

  const handleAddReturn = async () => {
    if (!formData.clientId)  { toast.error("Choisissez un client"); return; }
    if (!formData.venteId)   { toast.error("Choisissez une vente"); return; }
    if (!formData.produitId) { toast.error("Choisissez un produit"); return; }
    if (!formData.reason)    { toast.error("Choisissez une raison"); return; }

    setIsSubmitting(true);
    try {
      const created = await returnsApi.create({
        venteId:   formData.venteId,
        produitId: Number(formData.produitId),
        clientId:  formData.clientId,
        quantity:  formData.quantity,
        reason:    formData.reason,
        amount:    (selectedProduct?.price || 0) * formData.quantity,
        note:      formData.note || undefined,
      });
      setReturns([created, ...returns]);
      toast.success("Retour ajoute");
      setShowModal(false);
      setFormData({ clientId: 0, venteId: 0, produitId: "", quantity: 1, reason: "", note: "" });
    } catch {
      toast.error("Erreur lors de l'ajout");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExportBon = (item: ReturnItem) => {
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`
      <html><head><title>Bon de Retour ${item.reference}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; color: #111; }
          h1 { color: #0891b2; border-bottom: 2px solid #0891b2; padding-bottom: 10px; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; }
          .field { background: #f8fafc; padding: 12px 16px; border-radius: 8px; }
          .label { font-size: 12px; color: #64748b; margin-bottom: 4px; }
          .value { font-size: 15px; font-weight: bold; color: #0f172a; }
          .amount { text-align: center; margin-top: 30px; padding: 20px; background: #f0f9ff; border-radius: 12px; }
          .amount h2 { color: #0891b2; font-size: 28px; margin: 0; }
          .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #94a3b8; }
        </style>
      </head>
      <body>
        <h1>Bon de Retour</h1>
        <div class="grid">
          <div class="field"><div class="label">Reference</div><div class="value">${item.reference}</div></div>
          <div class="field"><div class="label">Date</div><div class="value">${item.dateRetour?.split("T")[0]}</div></div>
          <div class="field"><div class="label">Client</div><div class="value">${item.client}</div></div>
          <div class="field"><div class="label">Vente</div><div class="value">#${item.venteId}</div></div>
          <div class="field"><div class="label">Produit</div><div class="value">${item.product}</div></div>
          <div class="field"><div class="label">Quantite</div><div class="value">${item.quantity}</div></div>
          <div class="field"><div class="label">Raison</div><div class="value">${item.reason}</div></div>
          <div class="field"><div class="label">Statut</div><div class="value">${item.status}</div></div>
        </div>
        ${item.note ? `<div class="field"><div class="label">Note</div><div class="value">${item.note}</div></div>` : ""}
        <div class="amount">
          <div style="color:#64748b; font-size:13px; margin-bottom:6px;">Montant du remboursement</div>
          <h2>${item.amount.toLocaleString()} DH</h2>
        </div>
        <div class="footer">Sellora — ${new Date().toLocaleDateString("fr-FR")}</div>
      </body></html>
    `);
    win.document.close();
    win.print();
  };

  return (
    <div className="p-8 space-y-8">

      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black text-white">Retours</h1>
          <p className="text-gray-400 mt-2">Gestion des retours et remboursements</p>
        </div>
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
          onClick={() => setShowModal(true)}
          className="h-14 px-6 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold flex items-center gap-3 shadow-2xl">
          <Plus size={20} /> Nouveau retour
        </motion.button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-4 gap-5">
        {[
          { label: "Remboursements approuves", value: `${totalRefunds.toLocaleString()} DH`, icon: RotateCcw, gradient: "from-cyan-500/20 to-blue-600/10", iconBg: "bg-cyan-500/20", iconColor: "text-cyan-400", glow: "bg-cyan-500/10" },
          { label: "En attente", value: pendingReturns,  icon: Clock3,       gradient: "from-yellow-500/20 to-orange-500/10", iconBg: "bg-yellow-500/20", iconColor: "text-yellow-400", glow: "bg-yellow-500/10" },
          { label: "Approuves",  value: approvedReturns, icon: CheckCircle2, gradient: "from-green-500/20 to-emerald-600/10",  iconBg: "bg-green-500/20",  iconColor: "text-green-400",  glow: "bg-green-500/10" },
          { label: "Refuses",    value: refusedReturns,  icon: XCircle,      gradient: "from-red-500/20 to-pink-600/10",       iconBg: "bg-red-500/20",    iconColor: "text-red-400",    glow: "bg-red-500/10" },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div key={card.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} whileHover={{ scale: 1.03 }}
              className={`relative rounded-3xl p-6 border border-white/10 bg-gradient-to-br ${card.gradient} overflow-hidden`}>
              <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full ${card.glow}`} />
              <div className={`w-12 h-12 rounded-2xl ${card.iconBg} flex items-center justify-center mb-4`}><Icon size={22} className={card.iconColor} /></div>
              <p className="text-gray-400 text-sm">{card.label}</p>
              <p className="text-white text-2xl font-black mt-1">{card.value}</p>
            </motion.div>
          );
        })}
      </div>

      {/* SEARCH */}
      <div className="relative">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher par client, produit ou reference..."
          className="w-full h-14 rounded-2xl bg-white/5 border border-white/10 pl-14 pr-5 outline-none text-white placeholder:text-gray-500" />
      </div>

      {/* TABLE */}
      <div className="rounded-3xl overflow-hidden border border-white/10 bg-white/5 backdrop-blur-2xl">
        <div className="grid grid-cols-8 gap-4 px-8 py-5 bg-white/5 text-gray-400 font-semibold border-b border-white/10 text-sm">
          <div>Reference</div><div>Client</div><div>Produit</div><div>Qte</div>
          <div>Raison</div><div>Montant</div><div>Statut</div><div>Actions</div>
        </div>
        {filteredReturns.map((item, i) => (
          <motion.div key={item.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="grid grid-cols-8 gap-4 items-center px-8 py-5 border-b border-white/5 hover:bg-white/5 transition">
            <div className="text-cyan-400 font-mono font-bold text-sm">{item.reference}</div>
            <div className="text-white font-semibold text-sm">{item.client}</div>
            <div className="text-gray-300 text-sm">{item.product}</div>
            <div className="text-cyan-300 font-bold">{item.quantity}</div>
            <div className="text-gray-400 text-sm truncate">{item.reason}</div>
            <div className="text-white font-bold text-sm">{item.amount.toLocaleString()} DH</div>
            <div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                item.status === "APPROVED" ? "bg-green-500/20 text-green-400"
                : item.status === "PENDING" ? "bg-yellow-500/20 text-yellow-400"
                : "bg-red-500/20 text-red-400"}`}>
                {item.status === "APPROVED" ? "Approuve" : item.status === "PENDING" ? "En Attente" : "Refuse"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => handleExportBon(item)} className="w-9 h-9 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 flex items-center justify-center transition-colors border border-cyan-500/20" title="Bon de retour">
                <FileText size={14} className="text-cyan-400" />
              </button>
              {item.status === "PENDING" && (<>
                <button onClick={() => handleStatus(item.id, "APPROVED")} className="w-9 h-9 rounded-xl bg-green-500/10 hover:bg-green-500/20 flex items-center justify-center transition-colors border border-green-500/20" title="Approuver">
                  <Check size={14} className="text-green-400" />
                </button>
                <button onClick={() => handleStatus(item.id, "REFUSED")} className="w-9 h-9 rounded-xl bg-orange-500/10 hover:bg-orange-500/20 flex items-center justify-center transition-colors border border-orange-500/20" title="Refuser">
                  <Ban size={14} className="text-orange-400" />
                </button>
              </>)}
              <button onClick={() => handleDelete(item.id)} className="w-9 h-9 rounded-xl bg-red-500/10 hover:bg-red-500/20 flex items-center justify-center transition-colors border border-red-500/20" title="Supprimer">
                <Trash2 size={14} className="text-red-400" />
              </button>
            </div>
          </motion.div>
        ))}
        {filteredReturns.length === 0 && (
          <div className="py-16 text-center text-gray-500">Aucun retour trouve</div>
        )}
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-6">
          <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#081028] border border-white/10 p-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-black text-white">Nouveau retour</h2>
              <button onClick={() => setShowModal(false)} className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:text-white">
                <X size={22} />
              </button>
            </div>

            <div className="space-y-5">

              {/* CLIENT */}
              <div>
                <label className="text-gray-300 text-sm block mb-2 font-semibold">Client <span className="text-red-400">*</span></label>
                <select value={formData.clientId} onChange={(e) => setFormData({ ...formData, clientId: Number(e.target.value) })}
                  className="w-full h-12 rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 text-white outline-none text-sm">
                  <option value={0} style={{ backgroundColor: "#0f1e3d" }}>-- Choisir client --</option>
                  {clients.map(c => <option key={c.id} value={c.id} style={{ backgroundColor: "#0f1e3d", color: "#fff" }}>{c.prenom} {c.nom}</option>)}
                </select>
              </div>

              {/* VENTE */}
              <div>
                <label className="text-gray-300 text-sm block mb-2 font-semibold">Vente <span className="text-red-400">*</span></label>
                <select value={formData.venteId} onChange={(e) => setFormData({ ...formData, venteId: Number(e.target.value) })}
                  className="w-full h-12 rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 text-white outline-none text-sm">
                  <option value={0} style={{ backgroundColor: "#0f1e3d" }}>-- Choisir vente --</option>
                  {ventes.map(v => <option key={v.id} value={v.id} style={{ backgroundColor: "#0f1e3d", color: "#fff" }}>Vente #{v.id} — {v.clientName}</option>)}
                </select>
              </div>

              {/* PRODUIT */}
              <div>
                <label className="text-gray-300 text-sm block mb-2 font-semibold">Produit <span className="text-red-400">*</span></label>
                <select value={formData.produitId} onChange={(e) => setFormData({ ...formData, produitId: e.target.value })}
                  className="w-full h-12 rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 text-white outline-none text-sm">
                  <option value="" style={{ backgroundColor: "#0f1e3d" }}>-- Choisir produit --</option>
                  {productsData.map(p => <option key={p.id} value={String(p.id)} style={{ backgroundColor: "#0f1e3d", color: "#fff" }}>{p.name} — {p.price.toLocaleString()} DH</option>)}
                </select>
              </div>

              {/* QUANTITE + MONTANT */}
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="text-gray-300 text-sm block mb-2 font-semibold">Quantite</label>
                  <input type="number" min="1" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                    className="w-full h-12 rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 text-white outline-none text-sm" />
                </div>
                <div>
                  <label className="text-gray-300 text-sm block mb-2 font-semibold">Montant estime</label>
                  <div className="w-full h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 px-4 flex items-center">
                    <span className="text-cyan-400 font-black">
                      {selectedProduct ? (selectedProduct.price * formData.quantity).toLocaleString() : "0"} DH
                    </span>
                  </div>
                </div>
              </div>

              {/* RAISON */}
              <div>
                <label className="text-gray-300 text-sm block mb-2 font-semibold">Raison <span className="text-red-400">*</span></label>
                <select value={formData.reason} onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  className="w-full h-12 rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 text-white outline-none text-sm">
                  <option value="" style={{ backgroundColor: "#0f1e3d" }}>Choisir raison</option>
                  <option value="Produit defectueux" style={{ backgroundColor: "#0f1e3d" }}>Produit defectueux</option>
                  <option value="Erreur de commande" style={{ backgroundColor: "#0f1e3d" }}>Erreur de commande</option>
                  <option value="Produit non conforme" style={{ backgroundColor: "#0f1e3d" }}>Produit non conforme</option>
                  <option value="Client insatisfait" style={{ backgroundColor: "#0f1e3d" }}>Client insatisfait</option>
                  <option value="Livraison endommagee" style={{ backgroundColor: "#0f1e3d" }}>Livraison endommagee</option>
                  <option value="Autre" style={{ backgroundColor: "#0f1e3d" }}>Autre</option>
                </select>
              </div>

              {/* NOTE */}
              <div>
                <label className="text-gray-300 text-sm block mb-2 font-semibold">Note (optionnel)</label>
                <textarea value={formData.note} onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                  placeholder="Details supplementaires..." rows={3}
                  className="w-full rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 py-3 text-white outline-none text-sm resize-none" />
              </div>

              <button onClick={handleAddReturn} disabled={isSubmitting}
                className="w-full h-14 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold hover:opacity-90 transition-opacity disabled:opacity-60">
                {isSubmitting ? "En cours..." : "Ajouter retour"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Returns;
