import {
  Search, Plus, Pencil, Trash2, AlertTriangle, X,
  Package, PackageX, TrendingDown, DollarSign,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { stockApi } from "../../services/api";
import type { StockProduct, StockStatus } from "../../features/stock/data/stock.data";

const getStatus = (qty: number, min: number): StockStatus => {
  if (qty === 0) return "OUT_OF_STOCK";
  if (qty <= min) return "LOW_STOCK";
  return "IN_STOCK";
};

const statusConfig = {
  IN_STOCK:      { label: "En stock",   color: "bg-green-500/20 text-green-400",  border: "border-green-500/20" },
  LOW_STOCK:     { label: "Stock bas",  color: "bg-yellow-500/20 text-yellow-400", border: "border-yellow-500/20" },
  OUT_OF_STOCK:  { label: "Rupture",    color: "bg-red-500/20 text-red-400",       border: "border-red-500/20" },
};

const Stock = () => {
  const [products, setProducts] = useState<StockProduct[]>([]);
  useEffect(() => { stockApi.getAll().then(setProducts).catch(() => {}); }, []);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<StockStatus | "ALL">("ALL");
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<StockProduct | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    quantity: 0,
    minStock: 10,
    supplier: "",
    price: 0,
  });

  const filteredProducts = products.filter((p) => {
    const matchSearch = `${p.name} ${p.category} ${p.supplier} ${p.reference}`
      .toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "ALL" || p.status === filterStatus;
    return matchSearch && matchStatus;
  });

  // Stats
  const totalProducts   = products.length;
  const inStock         = products.filter((p) => p.status === "IN_STOCK").length;
  const lowStock        = products.filter((p) => p.status === "LOW_STOCK").length;
  const outOfStock      = products.filter((p) => p.status === "OUT_OF_STOCK").length;
  const totalValue      = products.reduce((s, p) => s + p.price * p.quantity, 0);

  const openAdd = () => {
    setEditingProduct(null);
    setFormData({ name: "", category: "", quantity: 0, minStock: 10, supplier: "", price: 0 });
    setShowModal(true);
  };

  const openEdit = (p: StockProduct) => {
    setEditingProduct(p);
    setFormData({ name: p.name, category: p.category, quantity: p.quantity, minStock: p.minStock, supplier: p.supplier, price: p.price });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    // Stock = Products — delete via productsApi not stockApi
    try {
      const { productsApi } = await import("../../services/api");
      await productsApi.delete(id);
      setProducts(products.filter(p => p.id !== id));
      toast.success("Produit supprimé");
    } catch { toast.error("Erreur suppression"); }
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.category) {
      toast.error("Remplissez les champs obligatoires");
      return;
    }

    if (editingProduct) {
      // Adjust stock quantity via API
      const diff = formData.quantity - editingProduct.quantity;
      try {
        if (diff !== 0) {
          await stockApi.adjust(editingProduct.id, diff, "Ajustement manuel");
        }
        setProducts(products.map((p) =>
          p.id === editingProduct.id
            ? { ...p, ...formData, status: getStatus(formData.quantity, formData.minStock), image: p.image, lastUpdated: new Date().toISOString().split("T")[0] }
            : p
        ));
        toast.success("Stock ajuste ✓");
      } catch { toast.error("Erreur ajustement stock"); }
    } else {
      // Nouveau produit → redirige vers Products page
      toast.error("Pour ajouter un produit, utilisez la page Produits");
      return;
    }
    setShowModal(false);
  };

  return (
    <div className="p-8 space-y-8">

      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black text-white">Stock</h1>
          <p className="text-gray-400 mt-2">Surveillance intelligente du stock</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={openAdd}
          className="h-14 px-6 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold flex items-center gap-3 shadow-2xl"
        >
          <Plus size={20} />
          Ajouter produit
        </motion.button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-4 gap-5">
        {[
          { label: "Total produits",   value: totalProducts, icon: Package,      gradient: "from-cyan-500/20 to-blue-600/10",    iconBg: "bg-cyan-500/20",   iconColor: "text-cyan-400",   glow: "bg-cyan-500/10" },
          { label: "En stock",         value: inStock,       icon: Package,      gradient: "from-green-500/20 to-emerald-600/10", iconBg: "bg-green-500/20",  iconColor: "text-green-400",  glow: "bg-green-500/10" },
          { label: "Stock bas",        value: lowStock,      icon: TrendingDown, gradient: "from-yellow-500/20 to-orange-500/10", iconBg: "bg-yellow-500/20", iconColor: "text-yellow-400", glow: "bg-yellow-500/10" },
          { label: "Rupture",          value: outOfStock,    icon: PackageX,     gradient: "from-red-500/20 to-pink-600/10",      iconBg: "bg-red-500/20",    iconColor: "text-red-400",    glow: "bg-red-500/10" },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ scale: 1.03 }}
              className={`relative rounded-3xl p-6 border border-white/10 bg-gradient-to-br ${card.gradient} overflow-hidden`}
            >
              <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full ${card.glow}`} />
              <div className={`w-12 h-12 rounded-2xl ${card.iconBg} flex items-center justify-center mb-4`}>
                <Icon size={22} className={card.iconColor} />
              </div>
              <p className="text-gray-400 text-sm">{card.label}</p>
              <p className="text-white text-3xl font-black mt-1">{card.value}</p>
            </motion.div>
          );
        })}
      </div>

      {/* VALEUR TOTALE */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl p-6 border border-white/10 bg-gradient-to-br from-purple-500/20 to-violet-600/10 flex items-center justify-between overflow-hidden relative"
      >
        <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-purple-500/10" />
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-purple-500/20 flex items-center justify-center">
            <DollarSign size={26} className="text-purple-400" />
          </div>
          <div>
            <p className="text-gray-400 text-sm">Valeur totale du stock</p>
            <p className="text-gray-500 text-xs">prix × quantité de tous les produits</p>
          </div>
        </div>
        <p className="text-4xl font-black text-cyan-400">{totalValue.toLocaleString()} DH</p>
      </motion.div>

      {/* ALERT RUPTURE */}
      <AnimatePresence>
        {outOfStock > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-3xl border border-red-500/20 bg-red-500/10 p-5 flex items-center gap-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-red-500/20 flex items-center justify-center flex-shrink-0">
              <AlertTriangle size={22} className="text-red-400" />
            </div>
            <div>
              <p className="text-white font-bold">
                {outOfStock} produit{outOfStock > 1 ? "s" : ""} en rupture de stock
              </p>
              <p className="text-red-300 text-sm">Réapprovisionnement nécessaire</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SEARCH + FILTERS */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom, catégorie, fournisseur..."
            className="w-full h-14 rounded-2xl bg-white/5 border border-white/10 pl-14 pr-5 outline-none text-white placeholder:text-gray-500"
          />
        </div>
        <div className="flex gap-2">
          {(["ALL", "IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-4 h-14 rounded-2xl text-sm font-bold border transition-all ${
                filterStatus === s
                  ? "bg-cyan-500/20 text-cyan-400 border-cyan-500/30"
                  : "bg-white/5 text-gray-400 border-white/10 hover:border-white/20"
              }`}
            >
              {s === "ALL" ? "Tous" : statusConfig[s].label}
            </button>
          ))}
        </div>
      </div>

      {/* TABLE */}
      <div className="rounded-3xl overflow-hidden border border-white/10 bg-white/5 backdrop-blur-2xl">

        {/* HEAD */}
        <div className="grid grid-cols-8 px-6 py-5 bg-white/5 text-gray-400 font-semibold border-b border-white/10 text-sm">
          <div className="col-span-2">Produit</div>
          <div>Référence</div>
          <div>Catégorie</div>
          <div>Quantité</div>
          <div>Prix</div>
          <div>Statut</div>
          <div>Actions</div>
        </div>

        {/* BODY */}
        <AnimatePresence>
          {filteredProducts.map((product, i) => {
            const st = statusConfig[product.status];
            const qtyPercent = Math.min((product.quantity / (product.minStock * 3)) * 100, 100);
            return (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: i * 0.04 }}
                className="grid grid-cols-8 items-center px-6 py-4 border-b border-white/5 hover:bg-white/5 transition group"
              >
                {/* PRODUCT */}
                <div className="col-span-2 flex items-center gap-4">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/10 group-hover:border-cyan-500/30 transition-colors flex items-center justify-center text-gray-500">
                      <Package size={20} />
                    </div>
                    {product.status === "OUT_OF_STOCK" && (
                      <div className="absolute inset-0 rounded-2xl bg-red-500/30 flex items-center justify-center">
                        <X size={16} className="text-red-300" />
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-white font-bold text-sm">{product.name}</p>
                    <p className="text-gray-500 text-xs">{product.supplier}</p>
                  </div>
                </div>

                {/* REF */}
                <div className="text-cyan-400 font-mono text-sm font-bold">{product.reference}</div>

                {/* CATEGORY */}
                <div className="text-gray-400 text-sm">{product.category}</div>

                {/* QUANTITY */}
                <div>
                  <p className={`font-black text-sm ${
                    product.quantity === 0 ? "text-red-400" :
                    product.quantity <= product.minStock ? "text-yellow-400" : "text-white"
                  }`}>
                    {product.quantity}
                  </p>
                  <div className="w-16 h-1.5 rounded-full bg-white/10 mt-1 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        product.quantity === 0 ? "bg-red-400" :
                        product.quantity <= product.minStock ? "bg-yellow-400" : "bg-green-400"
                      }`}
                      style={{ width: `${qtyPercent}%` }}
                    />
                  </div>
                </div>

                {/* PRICE */}
                <div className="text-cyan-300 font-bold text-sm">
                  {product.price.toLocaleString()} DH
                </div>

                {/* STATUS */}
                <div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${st.color} ${st.border}`}>
                    {st.label}
                  </span>
                </div>

                {/* ACTIONS */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEdit(product)}
                    className="w-9 h-9 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 flex items-center justify-center transition-colors border border-cyan-500/20"
                  >
                    <Pencil size={14} className="text-cyan-400" />
                  </button>
                  <button
                    onClick={() => handleDelete(product.id)}
                    className="w-9 h-9 rounded-xl bg-red-500/10 hover:bg-red-500/20 flex items-center justify-center transition-colors border border-red-500/20"
                  >
                    <Trash2 size={14} className="text-red-400" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* MODAL */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.85, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: 20 }}
              className="w-full max-w-2xl rounded-3xl bg-[#081028] border border-white/10 p-8 max-h-[90vh] overflow-auto"
            >

              {/* MODAL HEADER */}
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-black text-white">
                  {editingProduct ? "Modifier produit" : "Nouveau produit"}
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:text-white"
                >
                  <X size={22} />
                </button>
              </div>


              {/* FORM */}
              <div className="grid grid-cols-2 gap-5">

                <div className="col-span-2">
                  <label className="text-gray-300 text-sm block mb-2 font-semibold">Nom du produit <span className="text-red-400">*</span></label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ex: iPhone 15 Pro"
                    className="w-full h-12 rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 text-white outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="text-gray-300 text-sm block mb-2 font-semibold">Catégorie <span className="text-red-400">*</span></label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder="Ex: Smartphone"
                    className="w-full h-12 rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 text-white outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="text-gray-300 text-sm block mb-2 font-semibold">Fournisseur</label>
                  <input
                    type="text"
                    value={formData.supplier}
                    onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                    placeholder="Ex: Apple Supplier"
                    className="w-full h-12 rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 text-white outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="text-gray-300 text-sm block mb-2 font-semibold">Quantité</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                    className="w-full h-12 rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 text-white outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="text-gray-300 text-sm block mb-2 font-semibold">Stock minimum</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.minStock}
                    onChange={(e) => setFormData({ ...formData, minStock: Number(e.target.value) })}
                    className="w-full h-12 rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 text-white outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="text-gray-300 text-sm block mb-2 font-semibold">Prix unitaire (DH)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                    className="w-full h-12 rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 text-white outline-none text-sm"
                  />
                </div>

                {/* STATUS PREVIEW */}
                <div className="col-span-2">
                  <div className={`rounded-2xl px-5 py-3 flex items-center justify-between border ${
                    getStatus(formData.quantity, formData.minStock) === "IN_STOCK"
                      ? "bg-green-500/10 border-green-500/20"
                      : getStatus(formData.quantity, formData.minStock) === "LOW_STOCK"
                      ? "bg-yellow-500/10 border-yellow-500/20"
                      : "bg-red-500/10 border-red-500/20"
                  }`}>
                    <span className="text-gray-400 text-sm">Statut automatique</span>
                    <span className={`text-sm font-bold ${
                      getStatus(formData.quantity, formData.minStock) === "IN_STOCK" ? "text-green-400" :
                      getStatus(formData.quantity, formData.minStock) === "LOW_STOCK" ? "text-yellow-400" : "text-red-400"
                    }`}>
                      {statusConfig[getStatus(formData.quantity, formData.minStock)].label}
                    </span>
                  </div>
                </div>

              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSubmit}
                className="w-full mt-8 h-14 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold hover:opacity-90 transition-opacity"
              >
                {editingProduct ? "Modifier produit" : "Ajouter produit"}
              </motion.button>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Stock;