
import {
  Search, Plus, Trash2, Pencil, X, FileText,
} from "lucide-react";
import { devisApi, productsApi, clientsApi } from "../../services/api";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import DevisStats from "../../features/devis/components/DevisStats";

import type { Devis, DevisStatus, DevisItem } from "../../features/devis/types/devis.types";

const DevisPage = () => {
  const [devis, setDevis] = useState<Devis[]>([]);
  const [productsData, setProductsData] = useState<{id:number;name:string;price:number}[]>([]);
 useEffect(() => {
    devisApi.getAll().then(setDevis).catch(() => {});
    productsApi.getAll().then(setProductsData).catch(() => {});
    clientsApi.getAll().then(setClients).catch(() => {});
  }, []);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingDevis, setEditingDevis] = useState<Devis | null>(null);

  const [formData, setFormData] = useState({
    client: "",
    status: "PENDING" as DevisStatus,
  });

  const [items, setItems] = useState<{ produitId: string; quantite: number }[]>([
    { produitId: "", quantite: 1 },
  ]);
 const [clients, setClients] = useState<{id:number;nom:string;prenom:string}[]>([]);
const [clientId, setClientId] = useState(0);

  const filteredDevis = devis.filter((d) =>
    d.client.toLowerCase().includes(search.toLowerCase()) ||
    d.reference.toLowerCase().includes(search.toLowerCase())
  );

  const totalAmount = devis.reduce((s, d) => s + d.total, 0);
  const total = devis.length;
  const pending = devis.filter((d) => d.status === "PENDING").length;
  const approved = devis.filter((d) => d.status === "APPROVED").length;
  const rejected = devis.filter((d) => d.status === "REJECTED").length;

  const computedTotal = items.reduce((sum, item) => {
    const product = productsData.find((p) => String(p.id) === item.produitId);
    return sum + (product ? product.price * item.quantite : 0);
  }, 0);

  const handleAddItem = () => {
    setItems([...items, { produitId: "", quantite: 1 }]);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: string, value: string | number) => {
    setItems(items.map((item, i) => i === index ? { ...item, [field]: value } : item));
  };

  const handleDelete = async (id: number) => {
try { await devisApi.delete(id); setDevis(devis.filter(d => d.id !== id)); toast.success("Devis supprimé"); }
    catch { toast.error("Erreur suppression"); }
  };

  const handleExportPDF = (d: Devis) => {
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`
      <html>
        <head>
          <title>Devis ${d.reference}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; color: #111; }
            h1 { color: #0891b2; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background: #0891b2; color: white; padding: 10px; text-align: left; }
            td { padding: 10px; border-bottom: 1px solid #eee; }
            .badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; }
            .approved { background: #dcfce7; color: #16a34a; }
            .pending { background: #fef9c3; color: #ca8a04; }
            .rejected { background: #fee2e2; color: #dc2626; }
          </style>
        </head>
        <body>
          <h1>Devis</h1>
          <p><strong>Référence:</strong> ${d.reference}</p>
          <p><strong>Client:</strong> ${d.client}</p>
          <p><strong>Date:</strong> ${d.dateDevis}</p>
          <p><strong>Statut:</strong>
            <span class="badge ${d.status.toLowerCase()}">
              ${d.status === "APPROVED" ? "Approuvé" : d.status === "PENDING" ? "En Attente" : "Refusé"}
            </span>
          </p>
          <table>
            <thead>
              <tr><th>Produit</th><th>Quantité</th><th>Prix Unitaire</th><th>Sous-Total</th></tr>
            </thead>
            <tbody>
              ${d.items.map((item) => `
                <tr>
                  <td>${item.produitName}</td>
                  <td>${item.quantite}</td>
                  <td>${item.prixUnitaire.toLocaleString()} DH</td>
                  <td>${item.sousTotal.toLocaleString()} DH</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
          <h3 style="text-align:right; margin-top:20px; color:#0891b2;">
            Total: ${d.total.toLocaleString()} DH
          </h3>
        </body>
      </html>
    `);
    win.document.close();
    win.print();
  };

const handleSubmit = async () => {
    if (!clientId) { toast.error("Choisissez un client"); return; }
    if (items.every(i => !i.produitId)) { toast.error("Choisissez au moins un produit"); return; }

    try {
      if (editingDevis) {
        const updated = await devisApi.updateStatus(editingDevis.id, formData.status);
        setDevis(devis.map(d => d.id === editingDevis.id ? { ...d, ...updated } : d));
        toast.success("Devis modifié ✓");
      } else {
        const created = await devisApi.create({
          clientId: clientId,
          items: items
            .filter(item => item.produitId)
            .map(item => ({
              produitId: Number(item.produitId),
              quantite: item.quantite,
              prixUnitaire: productsData.find(p => String(p.id) === item.produitId)?.price ?? 0,
            })),
        });
        setDevis([created, ...devis]);
        toast.success("Devis ajouté ✓");
      }
      setShowModal(false);
      setEditingDevis(null);
      setClientId(0);
      setFormData({ client: "", status: "PENDING" });
      setItems([{ produitId: "", quantite: 1 }]);
    } catch {
      toast.error("Erreur lors de la sauvegarde");
    }
  };


  return (
    <div className="p-8">

      {/* HEADER */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-black text-white">Devis</h1>
          <p className="text-gray-400 mt-2">Gestion des devis clients</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            setEditingDevis(null);
            setFormData({ client: "", status: "PENDING" });
            setItems([{ produitId: "", quantite: 1 }]);
            setShowModal(true);
          }}
          className="h-14 px-6 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold flex items-center gap-3 shadow-2xl"
        >
          <Plus size={20} />
          Nouveau devis
        </motion.button>
      </div>

      {/* STATS */}
      <DevisStats
        total={total}
        pending={pending}
        approved={approved}
        rejected={rejected}
        totalAmount={totalAmount}
      />

      {/* SEARCH */}
      <div className="mb-8 relative">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher par client ou référence..."
          className="w-full h-14 rounded-2xl bg-white/5 border border-white/10 pl-14 pr-5 outline-none text-white"
        />
      </div>

      {/* TABLE */}
      <div className="rounded-3xl overflow-hidden border border-white/10 bg-white/5 backdrop-blur-2xl">

        {/* HEAD */}
        <div className="grid grid-cols-7 px-8 py-5 bg-white/5 text-gray-400 font-semibold border-b border-white/10 text-sm">
          <div>Référence</div>
          <div>Client</div>
          <div>Date</div>
          <div>Total</div>
          <div>Produits</div>
          <div>Statut</div>
          <div>Actions</div>
        </div>

        {/* BODY */}
        {filteredDevis.map((item, i) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="grid grid-cols-7 items-center px-8 py-5 border-b border-white/5 hover:bg-white/5 transition"
          >
            <div className="text-cyan-400 font-mono font-bold text-sm">
              {item.reference}
            </div>
            <div className="text-gray-300">{item.client}</div>
            <div className="text-gray-400 text-sm">{item.dateDevis}</div>
            <div className="text-cyan-300 font-bold">
              {item.total.toLocaleString()} DH
            </div>
            <div className="text-white">{item.products} produit{item.products > 1 ? "s" : ""}</div>
            <div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                item.status === "APPROVED"
                  ? "bg-green-500/20 text-green-400"
                  : item.status === "PENDING"
                  ? "bg-yellow-500/20 text-yellow-400"
                  : "bg-red-500/20 text-red-400"
              }`}>
                {item.status === "APPROVED" ? "Approuvé" : item.status === "PENDING" ? "En Attente" : "Refusé"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleExportPDF(item)}
                className="w-9 h-9 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 flex items-center justify-center transition-colors"
                title="Exporter PDF"
              >
                <FileText size={15} className="text-cyan-400" />
              </button>
              <button
                onClick={() => {
                  setEditingDevis(item);
                  setFormData({ client: item.client, status: item.status });
                  setItems(item.items.map((it) => ({ produitId: String(it.produitId), quantite: it.quantite })));
                  setShowModal(true);
                }}
                className="w-9 h-9 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 flex items-center justify-center transition-colors"
                title="Modifier"
              >
                <Pencil size={15} className="text-blue-400" />
              </button>
              <button
                onClick={() => handleDelete(item.id)}
                className="w-9 h-9 rounded-xl bg-red-500/10 hover:bg-red-500/20 flex items-center justify-center transition-colors"
                title="Supprimer"
              >
                <Trash2 size={15} className="text-red-400" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-2xl rounded-3xl bg-[#081028] border border-white/10 p-8 max-h-[90vh] overflow-auto"
          >

            {/* MODAL HEADER */}
            <div className="sticky top-0 bg-[#081028] flex items-center justify-between mb-8 pb-4 z-20">
              <h2 className="text-3xl font-black text-white">
                {editingDevis ? "Modifier devis" : "Nouveau devis"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:text-white"
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-5">

{/* CLIENT */}
<div>
  <label className="text-gray-300 text-sm block mb-2 font-semibold">Client</label>
  <select value={clientId} onChange={(e) => setClientId(Number(e.target.value))}
    className="w-full h-14 rounded-2xl bg-[#0f1e3d] border border-white/10 px-5 text-white outline-none">
    <option value={0}>-- Choisir client --</option>
    {clients.map(c => <option key={c.id} value={c.id}>{c.prenom} {c.nom}</option>)}
  </select>
</div>

              {/* STATUS */}
              <div>
                <label className="text-gray-300 text-sm block mb-2 font-semibold">Statut</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as DevisStatus })}
                  className="w-full h-14 rounded-2xl bg-[#0f1e3d] border border-white/10 px-5 text-white outline-none"
                >
                  <option value="PENDING" className="bg-[#0f1e3d]">En Attente</option>
                  <option value="APPROVED" className="bg-[#0f1e3d]">Approuvé</option>
                  <option value="REJECTED" className="bg-[#0f1e3d]">Refusé</option>
                </select>
              </div>

              {/* ITEMS */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-gray-300 text-sm font-semibold">Produits</label>
                  <button
                    onClick={handleAddItem}
                    className="flex items-center gap-2 text-cyan-400 text-sm hover:text-cyan-300 transition-colors"
                  >
                    <Plus size={16} />
                    Ajouter produit
                  </button>
                </div>

                <div className="space-y-3">
                  {items.map((item, index) => {
                    const product = productsData.find((p) => String(p.id) === item.produitId);
                    return (
                      <div key={index} className="flex items-center gap-3">
                        <select
                          value={item.produitId}
                          onChange={(e) => handleItemChange(index, "produitId", e.target.value)}
                          className="flex-1 h-12 rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 text-white outline-none text-sm"
                        >
                          <option value="" className="bg-[#0f1e3d]">Choisir produit</option>
                          {productsData.map((p) => (
                            <option key={p.id} value={String(p.id)} className="bg-[#0f1e3d]">
                              {p.name} — {p.price.toLocaleString()} DH
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          min="1"
                          value={item.quantite}
                          onChange={(e) => handleItemChange(index, "quantite", Number(e.target.value))}
                          className="w-20 h-12 rounded-2xl bg-[#0f1e3d] border border-white/10 px-3 text-white outline-none text-sm text-center"
                        />
                        {product && (
                          <span className="text-cyan-400 text-sm font-bold w-28 text-right">
                            {(product.price * item.quantite).toLocaleString()} DH
                          </span>
                        )}
                        {items.length > 1 && (
                          <button
                            onClick={() => handleRemoveItem(index)}
                            className="w-9 h-9 rounded-xl bg-red-500/10 hover:bg-red-500/20 flex items-center justify-center transition-colors flex-shrink-0"
                          >
                            <X size={14} className="text-red-400" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* TOTAL PREVIEW */}
              {computedTotal > 0 && (
                <div className="rounded-2xl bg-white/5 border border-white/10 px-5 py-4 flex justify-between items-center">
                  <span className="text-gray-400 text-sm">Total estimé</span>
                  <span className="text-white font-black text-xl">
                    {computedTotal.toLocaleString()} DH
                  </span>
                </div>
              )}

              <button
                onClick={handleSubmit}
                className="w-full h-14 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold hover:opacity-90 transition-opacity"
              >
                {editingDevis ? "Modifier" : "Ajouter"}
              </button>

            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default DevisPage;