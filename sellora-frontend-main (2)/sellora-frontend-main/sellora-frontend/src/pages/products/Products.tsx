import {
  Search, Plus, Pencil, Trash2, X, AlertTriangle,
  Package, PackageX, TrendingUp, BarChart3, RefreshCw,
} from "lucide-react";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { productsApi, categoriesApi, suppliersApi } from "../../services/api";
import type { Product } from "../../services/api";

const StatCard = ({ icon, label, value, gradient, glow }: {
  icon: React.ReactNode; label: string; value: string | number;
  gradient: string; glow: string;
}) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
    whileHover={{ scale: 1.03, y: -4 }}
    className={`relative overflow-hidden rounded-3xl border p-6 ${gradient}`}
    style={{ boxShadow: glow }}>
    <motion.div animate={{ scale: [1, 1.3, 1], opacity: [0.15, 0.25, 0.15] }}
      transition={{ duration: 4, repeat: Infinity }}
      className="absolute -top-6 -right-6 w-32 h-32 rounded-full bg-white/10" />
    <div className="relative z-10 flex items-center gap-4">
      <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center text-white flex-shrink-0">{icon}</div>
      <div>
        <p className="text-white/70 text-sm font-medium">{label}</p>
        <p className="text-white text-3xl font-black mt-0.5">{value}</p>
      </div>
    </div>
  </motion.div>
);

const Products = () => {
  const [products,       setProducts]       = useState<Product[]>([]);
  const [categories,     setCategories]     = useState<{id:number;name:string}[]>([]);
  const [suppliers,      setSuppliers]      = useState<{id:number;company:string}[]>([]);
  const [search,         setSearch]         = useState("");
  const [isLoading,      setIsLoading]      = useState(true);
  const [showModal,      setShowModal]      = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isSubmitting,   setIsSubmitting]   = useState(false);

  const [formData, setFormData] = useState({
    name: "", categoryId: 0, supplierId: 0, brand: "",
    quantity: 0, prixAchat: 0, price: 0, image: "", codeBarre: "",
  });

  // ── Marge calculée ────────────────────────────────────────────
  const marge = formData.price > 0 && formData.prixAchat > 0
    ? (((formData.price - formData.prixAchat) / formData.price) * 100).toFixed(1)
    : null;

  // ── Load ──────────────────────────────────────────────────────
  const loadAll = async () => {
    setIsLoading(true);
    try {
      const [p, c, s] = await Promise.all([
        productsApi.getAll(),
        categoriesApi.getAll(),
        suppliersApi.getAll(),
      ]);
      setProducts(p);
      setCategories(c);
      setSuppliers(s);
    } catch {
      toast.error("Erreur chargement");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  // ── Computed ──────────────────────────────────────────────────
  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category?.toLowerCase().includes(search.toLowerCase())
  );
  const totalProducts   = products.length;
  const activeProducts  = products.filter(p => p.status === "ACTIVE").length;
  const outOfStockCount = products.filter(p => p.quantity <= 0).length;
  const totalValeur     = products.reduce((acc, p) => acc + p.price * p.quantity, 0);
  const outOfStockList  = products.filter(p => p.quantity <= 0);
  const lowStockList    = products.filter(p => p.quantity > 0 && p.quantity <= 5);

  // ── Delete ────────────────────────────────────────────────────
  const handleDelete = async (id: number) => {
    if (!window.confirm("Supprimer ce produit ?")) return;
    try {
      await productsApi.delete(id);
      setProducts(prev => prev.filter(p => p.id !== id));
      toast.success("Produit supprimé ✓");
    } catch (err: any) {
      toast.error(err.message || "Erreur suppression");
    }
  };

  // ── Reset form ────────────────────────────────────────────────
  const resetForm = () => setFormData({
    name: "", categoryId: 0, supplierId: 0, brand: "",
    quantity: 0, prixAchat: 0, price: 0, image: "", codeBarre: "",
  });

  // ── Open edit modal ───────────────────────────────────────────
  const openEdit = (p: Product) => {
    setEditingProduct(p);
    const cat = categories.find(c => c.name === p.category);
    const sup = suppliers.find(s => s.company === p.supplier);
    setFormData({
      name: p.name, categoryId: cat?.id ?? 0, supplierId: sup?.id ?? 0,
      brand: p.brand ?? "", quantity: p.quantity,
      prixAchat: 0, price: p.price, image: p.image ?? "", codeBarre: "",
    });
    setShowModal(true);
  };

  // ── Submit ────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!formData.name) { toast.error("Nom obligatoire"); return; }
    setIsSubmitting(true);
    try {
      if (editingProduct) {
        const updated = await productsApi.update(editingProduct.id, {
          name: formData.name, categoryId: formData.categoryId || 1,
          supplierId: formData.supplierId || undefined,
          brand: formData.brand, image: formData.image || editingProduct.image,
          quantity: formData.quantity, price: formData.price,
        });
        if (updated) setProducts(prev => prev.map(p => p.id === editingProduct.id ? { ...p, ...updated } : p));
        toast.success("Produit modifié ✓");
      } else {
        const created = await productsApi.create({
          name: formData.name, categoryId: formData.categoryId || 1,
          supplierId: formData.supplierId || undefined,
          brand: formData.brand,
          image: formData.image || "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400",
          quantity: formData.quantity, price: formData.price,
        });
        if (created) setProducts(prev => [created, ...prev]);
        toast.success("Produit ajouté ✓");
      }
      setShowModal(false); setEditingProduct(null); resetForm();
    } catch (err: any) {
      toast.error(err.message || "Erreur");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-8">
      {/* HEADER */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-black text-white">Produits</h1>
          <p className="text-gray-400 mt-2">Gestion des produits</p>
        </div>
        <div className="flex gap-3">
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={loadAll}
            className="h-14 px-5 rounded-2xl bg-white/10 border border-white/10 text-white flex items-center gap-2">
            <RefreshCw size={18} className={isLoading ? "animate-spin" : ""} />
          </motion.button>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={() => { setEditingProduct(null); resetForm(); setShowModal(true); }}
            className="h-14 px-6 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold flex items-center gap-3 shadow-2xl">
            <Plus size={20} /> Ajouter produit
          </motion.button>
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-4 gap-5 mb-8">
        <StatCard icon={<Package size={26} />} label="Total produits" value={totalProducts}
          gradient="bg-gradient-to-br from-cyan-600/30 to-blue-700/20 border-cyan-500/20" glow="0 0 30px rgba(6,182,212,0.15)" />
        <StatCard icon={<TrendingUp size={26} />} label="Produits actifs" value={activeProducts}
          gradient="bg-gradient-to-br from-emerald-600/30 to-teal-700/20 border-emerald-500/20" glow="0 0 30px rgba(16,185,129,0.15)" />
        <StatCard icon={<PackageX size={26} />} label="Rupture de stock" value={outOfStockCount}
          gradient="bg-gradient-to-br from-red-600/30 to-rose-700/20 border-red-500/20" glow="0 0 30px rgba(239,68,68,0.15)" />
        <StatCard icon={<BarChart3 size={26} />} label="Valeur du stock" value={`${totalValeur.toLocaleString()} DH`}
          gradient="bg-gradient-to-br from-violet-600/30 to-purple-700/20 border-violet-500/20" glow="0 0 30px rgba(139,92,246,0.15)" />
      </div>

      {/* ALERTES */}
      {outOfStockList.length > 0 && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          className="mb-5 rounded-3xl border border-red-500/20 bg-red-500/10 p-5 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-red-500/20 flex items-center justify-center text-red-400"><AlertTriangle size={28} /></div>
          <div>
            <h3 className="text-white font-bold text-lg">Produits en rupture</h3>
            <p className="text-red-300 text-sm">{outOfStockList.length} produit(s) nécessitent un réapprovisionnement.</p>
          </div>
        </motion.div>
      )}
      {lowStockList.length > 0 && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          className="mb-8 rounded-3xl border border-yellow-500/20 bg-yellow-500/10 p-5 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-yellow-500/20 flex items-center justify-center text-yellow-300"><AlertTriangle size={28} /></div>
          <div>
            <h3 className="text-white font-bold text-lg">Stock faible</h3>
            <p className="text-yellow-200 text-sm">{lowStockList.length} produit(s) presque épuisés.</p>
          </div>
        </motion.div>
      )}

      {/* SEARCH */}
      <div className="mb-8 relative">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher..."
          className="w-full h-14 rounded-2xl bg-white/5 border border-white/10 pl-14 pr-5 outline-none text-white placeholder:text-gray-500" />
      </div>

      {/* TABLE */}
      <div className="rounded-3xl overflow-hidden border border-white/10 bg-white/5 backdrop-blur-2xl">
        <div className="grid grid-cols-[2.2fr_1.2fr_0.9fr_1fr_1.1fr_1.4fr_1.3fr_1.4fr] gap-4 px-8 py-5 bg-white/5 text-gray-400 font-semibold border-b border-white/10 text-sm">
          <div>Produit</div><div>Catégorie</div><div>Stock</div><div>Prix vente</div>
          <div>Code-barre</div><div>Créé le</div><div>Status</div><div>Actions</div>
        </div>
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-16 text-center text-gray-500">Aucun produit trouvé</div>
        ) : filteredProducts.map(p => (
          <motion.div key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-[2.2fr_1.2fr_0.9fr_1fr_1.1fr_1.4fr_1.3fr_1.4fr] gap-4 items-center px-8 py-5 border-b border-white/5 hover:bg-white/5 transition">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-white/5 border border-cyan-500/20 shrink-0 flex items-center justify-center text-gray-500">
                <Package size={20} />
              </div>
              <div className="min-w-0">
                <h3 className="text-white font-bold truncate text-sm">{p.name}</h3>
                <p className="text-gray-500 text-xs">#{p.id}</p>
              </div>
            </div>
            <div className="text-gray-300 text-sm">{p.category || "—"}</div>
            <div className={`font-bold ${p.quantity <= 0 ? "text-red-400" : p.quantity <= 5 ? "text-yellow-300" : "text-cyan-300"}`}>{p.quantity}</div>
            <div className="text-white font-bold text-sm">{p.price} DH</div>
            <div className="text-gray-500 text-xs font-mono">—</div>
            <div className="text-gray-500 text-xs">{p.createdAt ? new Date(p.createdAt).toLocaleDateString("fr-FR") : "—"}</div>
            <div>
              <span className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                p.status === "ACTIVE" ? "bg-green-500/20 text-green-300"
                : p.status === "LOW_STOCK" ? "bg-yellow-500/20 text-yellow-300"
                : "bg-red-500/20 text-red-300"}`}>{p.status}</span>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => openEdit(p)}
                className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-300 hover:scale-110 transition">
                <Pencil size={16} />
              </button>
              <button onClick={() => handleDelete(p.id)}
                className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-300 hover:scale-110 transition">
                <Trash2 size={16} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-5">
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-xl max-h-[90vh] overflow-hidden rounded-3xl bg-[#081028] border border-white/10 flex flex-col">
            <div className="sticky top-0 z-20 bg-[#081028] border-b border-white/10 flex items-center justify-between p-6">
              <h2 className="text-3xl font-black text-white">{editingProduct ? "Modifier produit" : "Ajouter produit"}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white"><X size={24} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-8 space-y-5">


              {/* Nom */}
              <div>
                <label className="text-gray-300 text-sm block mb-2">Nom du produit *</label>
                <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full h-14 rounded-2xl bg-white/5 border border-white/10 px-5 text-white outline-none focus:border-cyan-500/40 transition-colors" />
              </div>

              {/* Code-barre */}
              <div>
                <label className="text-gray-300 text-sm block mb-2">Code-barre</label>
                <input type="text" value={formData.codeBarre} onChange={e => setFormData({ ...formData, codeBarre: e.target.value })}
                  placeholder="Ex: 6111234567890"
                  className="w-full h-14 rounded-2xl bg-white/5 border border-white/10 px-5 text-white outline-none focus:border-cyan-500/40 transition-colors placeholder:text-gray-600 font-mono" />
              </div>

            

              {/* Catégorie */}
              <div>
                <label className="text-gray-300 text-sm block mb-2">Catégorie</label>
                <select value={formData.categoryId} onChange={e => setFormData({ ...formData, categoryId: Number(e.target.value) })}
                  className="w-full h-14 rounded-2xl bg-[#081028] border border-white/10 px-5 text-white outline-none">
                  <option value={0}>— Choisir —</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

        

              {/* Quantité */}
              <div>
                <label className="text-gray-300 text-sm block mb-2">Quantité</label>
                <input type="number" value={formData.quantity} onChange={e => setFormData({ ...formData, quantity: Number(e.target.value) })}
                  className="w-full h-14 rounded-2xl bg-white/5 border border-white/10 px-5 text-white outline-none focus:border-cyan-500/40 transition-colors" />
              </div>

              {/* Prix achat + vente */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-gray-300 text-sm block mb-2">Prix d'achat (DH)</label>
                  <input type="number" value={formData.prixAchat} onChange={e => setFormData({ ...formData, prixAchat: Number(e.target.value) })}
                    className="w-full h-14 rounded-2xl bg-white/5 border border-white/10 px-5 text-white outline-none focus:border-cyan-500/40 transition-colors" />
                </div>
                <div>
                  <label className="text-gray-300 text-sm block mb-2">Prix de vente (DH)</label>
                  <input type="number" value={formData.price} onChange={e => setFormData({ ...formData, price: Number(e.target.value) })}
                    className="w-full h-14 rounded-2xl bg-white/5 border border-white/10 px-5 text-white outline-none focus:border-cyan-500/40 transition-colors" />
                </div>
              </div>

              {/* Marge calculée */}
              <div className={`rounded-2xl border px-5 py-4 transition-all ${
                marge !== null ? Number(marge) >= 0 ? "bg-emerald-500/10 border-emerald-500/20" : "bg-red-500/10 border-red-500/20"
                : "bg-white/5 border-white/10"}`}>
                <p className="text-gray-400 text-xs mb-1">Marge calculée</p>
                {marge !== null ? (
                  <p className={`text-2xl font-black ${Number(marge) >= 0 ? "text-emerald-300" : "text-red-300"}`}>
                    {marge}%
                    <span className="text-sm font-normal text-gray-400 ml-2">
                      ({(formData.price - formData.prixAchat).toFixed(2)} DH / unité)
                    </span>
                  </p>
                ) : (
                  <p className="text-gray-500 text-sm">Entrez le prix d'achat et de vente</p>
                )}
              </div>

            </div>
            <div className="sticky bottom-0 bg-[#081028] border-t border-white/10 p-6">
              <button onClick={handleSubmit} disabled={isSubmitting}
                className="w-full h-14 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold disabled:opacity-50">
                {isSubmitting ? "En cours..." : editingProduct ? "Modifier" : "Ajouter"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Products;
