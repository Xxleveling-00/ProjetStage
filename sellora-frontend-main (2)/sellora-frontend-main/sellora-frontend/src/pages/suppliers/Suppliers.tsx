import { useState, useEffect } from "react";
import {
  Search, Plus, Pencil, Trash2, X,
  Building2, Mail, Phone, MapPin, Package, TrendingUp,
  CheckCircle, XCircle, Users,
} from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

import { suppliersApi } from "../../services/api";
import type { Supplier } from "../../features/suppliers/types/supplier.types";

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

// ─────────────────────────────────────────────────────────────────────────────

const Suppliers = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  useEffect(() => { suppliersApi.getAll().then(setSuppliers).catch(() => {}); }, []);
  const [search, setSearch]       = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);

  const [formData, setFormData] = useState({
    company: "", contactName: "", email: "",
    phone: "", city: "", adresse: "",
  });

  // ── stats ──────────────────────────────────────────────────────────
  const totalSuppliers  = suppliers.length;
  const activeCount     = suppliers.filter((s) => s.status === "ACTIVE").length;
  const inactiveCount   = suppliers.filter((s) => s.status === "INACTIVE").length;
  const totalMontant    = suppliers.reduce((acc, s) => acc + s.totalAmount, 0);

  const filteredSuppliers = suppliers.filter((s) =>
    s.company.toLowerCase().includes(search.toLowerCase()) ||
    s.contactName.toLowerCase().includes(search.toLowerCase()) ||
    s.city.toLowerCase().includes(search.toLowerCase())
  );

  const resetForm = () => {
    setFormData({ company: "", contactName: "", email: "", phone: "", city: "", adresse: "" });
  };

  const handleDelete = async (id: number) => {
    try { await suppliersApi.delete(id); setSuppliers(prev => prev.filter(s => s.id !== id)); toast.success("Fournisseur supprimé"); }
    catch { toast.error("Erreur suppression"); }
  };

  const handleSubmit = async () => {
    if (!formData.company || !formData.contactName || !formData.email) {
      toast.error("Remplissez les champs obligatoires");
      return;
    }

    try {
      if (editingSupplier) {
        const updated = await suppliersApi.update(editingSupplier.id, { company: formData.company, contactName: formData.contactName, email: formData.email, phone: formData.phone, city: formData.city, status: "ACTIVE" });
        setSuppliers(prev => prev.map(s => s.id === editingSupplier.id ? { ...s, ...updated } : s));
        toast.success("Fournisseur modifié");
      } else {
        const created = await suppliersApi.create({ company: formData.company, contactName: formData.contactName, email: formData.email, phone: formData.phone, city: formData.city });
        setSuppliers(prev => [created, ...prev]);
        toast.success("Fournisseur ajouté");
      }
      setShowModal(false); setEditingSupplier(null); resetForm();
    } catch { toast.error("Erreur sauvegarde"); }
  };

  return (
    <div className="p-8">

      {/* HEADER */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-black text-white">Fournisseurs</h1>
          <p className="text-gray-400 mt-2">Gestion des fournisseurs</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => { setEditingSupplier(null); resetForm(); setShowModal(true); }}
          className="h-14 px-6 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold flex items-center gap-3 shadow-2xl"
        >
          <Plus size={20} /> Ajouter fournisseur
        </motion.button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-4 gap-5 mb-8">
        <StatCard icon={<Users size={26} />} label="Total fournisseurs" value={totalSuppliers}
          gradient="bg-gradient-to-br from-cyan-600/30 to-blue-700/20 border-cyan-500/20"
          glow="0 0 30px rgba(6,182,212,0.15)" />
        <StatCard icon={<CheckCircle size={26} />} label="Actifs" value={activeCount}
          gradient="bg-gradient-to-br from-emerald-600/30 to-teal-700/20 border-emerald-500/20"
          glow="0 0 30px rgba(16,185,129,0.15)" />
        <StatCard icon={<XCircle size={26} />} label="Inactifs" value={inactiveCount}
          gradient="bg-gradient-to-br from-red-600/30 to-rose-700/20 border-red-500/20"
          glow="0 0 30px rgba(239,68,68,0.15)" />
        <StatCard icon={<TrendingUp size={26} />} label="Montant total" value={`${totalMontant.toLocaleString()} DH`}
          gradient="bg-gradient-to-br from-violet-600/30 to-purple-700/20 border-violet-500/20"
          glow="0 0 30px rgba(139,92,246,0.15)" />
      </div>

      {/* SEARCH */}
      <div className="mb-6 relative">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text" value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher fournisseur, contact, ville..."
          className="w-full h-14 rounded-2xl bg-white/5 border border-white/10 pl-14 pr-5 outline-none text-white placeholder:text-gray-500 focus:border-cyan-500/40 transition-colors"
        />
      </div>

      {/* TABLE */}
      <div className="rounded-3xl overflow-hidden border border-white/10 bg-white/5 backdrop-blur-2xl">
        <div className="grid grid-cols-[2.2fr_1.4fr_1.8fr_1.4fr_1.1fr_1fr_0.9fr_1.2fr] gap-4 px-6 py-4 bg-white/5 border-b border-white/10 text-gray-400 text-xs font-semibold uppercase tracking-wider">
          <div>Entreprise</div>
          <div>Responsable</div>
          <div>Email</div>
          <div>Téléphone</div>
          <div>Ville</div>
          <div>Produits</div>
          <div>Statut</div>
          <div>Actions</div>
        </div>

        {filteredSuppliers.map((supplier, idx) => (
          <motion.div
            key={supplier.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.04 }}
            className="grid grid-cols-[2.2fr_1.4fr_1.8fr_1.4fr_1.1fr_1fr_0.9fr_1.2fr] gap-4 items-center px-6 py-4 border-b border-white/5 hover:bg-white/[0.03] transition-colors"
          >
            {/* Entreprise */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/10 flex-shrink-0 flex items-center justify-center">
                <Building2 size={18} className="text-gray-500" />
              </div>
              <div className="min-w-0">
                <p className="text-white font-bold text-sm truncate">{supplier.company}</p>
                <p className="text-gray-500 text-xs">#{supplier.id}</p>
              </div>
            </div>

            <div className="text-gray-300 text-sm truncate">{supplier.contactName}</div>

            <div className="flex items-center gap-1.5 min-w-0">
              <Mail size={13} className="text-gray-500 flex-shrink-0" />
              <span className="text-gray-300 text-sm truncate">{supplier.email}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <Phone size={13} className="text-gray-500" />
              <span className="text-gray-300 text-sm">{supplier.phone}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <MapPin size={13} className="text-gray-500" />
              <span className="text-gray-300 text-sm">{supplier.city}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <Package size={13} className="text-cyan-500" />
              <span className="text-cyan-300 font-bold">{supplier.products}</span>
            </div>

            <div>
              <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                supplier.status === "ACTIVE"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/20"
                  : "bg-red-500/20 text-red-300 border border-red-500/20"
              }`}>
                {supplier.status === "ACTIVE" ? "Actif" : "Inactif"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setEditingSupplier(supplier);
                  setFormData({ company: supplier.company, contactName: supplier.contactName,
                    email: supplier.email, phone: supplier.phone, city: supplier.city,
                    adresse: supplier.adresse ?? "" });
                  setShowModal(true);
                }}
                className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-300 hover:scale-110 transition"
              ><Pencil size={15} /></button>
              <button
                onClick={() => handleDelete(supplier.id)}
                className="w-9 h-9 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-300 hover:scale-110 transition"
              ><Trash2 size={15} /></button>
            </div>
          </motion.div>
        ))}

        {filteredSuppliers.length === 0 && (
          <div className="py-16 text-center">
            <Building2 size={36} className="text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500">Aucun fournisseur trouvé</p>
          </div>
        )}
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-5">
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-xl rounded-3xl bg-[#081028] border border-white/10 overflow-hidden"
          >
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h2 className="text-2xl font-black text-white">
                {editingSupplier ? "Modifier fournisseur" : "Ajouter fournisseur"}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white">
                <X size={22} />
              </button>
            </div>

            <div className="p-6 space-y-4">

              {/* Fields grid */}
              <div className="grid grid-cols-2 gap-4">
                {[
                  { key: "company",     label: "Entreprise *",  full: true },
                  { key: "contactName", label: "Responsable *", full: false },
                  { key: "email",       label: "Email *",       full: false },
                  { key: "phone",       label: "Téléphone",     full: false },
                  { key: "city",        label: "Ville",         full: false },
                  { key: "adresse",     label: "Adresse",       full: true },
                ].map(({ key, label, full }) => (
                  <div key={key} className={full ? "col-span-2" : ""}>
                    <label className="text-gray-300 text-sm block mb-1.5">{label}</label>
                    <input
                      type={key === "email" ? "email" : "text"}
                      value={(formData as any)[key]}
                      onChange={(e) => setFormData((p) => ({ ...p, [key]: e.target.value }))}
                      className="w-full h-12 rounded-2xl bg-white/5 border border-white/10 px-4 text-white outline-none focus:border-cyan-500/40 transition-colors text-sm"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 border-t border-white/10">
              <button
                onClick={handleSubmit}
                className="w-full h-12 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold"
              >
                {editingSupplier ? "Modifier" : "Ajouter"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Suppliers;