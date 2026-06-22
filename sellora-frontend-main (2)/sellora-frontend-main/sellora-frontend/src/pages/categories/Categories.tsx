import { useState, useEffect } from "react";
import { Search, Plus, Pencil, Trash2, X, GripVertical, Tag, Layers, GitBranch, CalendarDays } from "lucide-react";
import { motion, Reorder } from "framer-motion";
import toast from "react-hot-toast";

import { categoriesApi } from "../../services/api";
import type { Category } from "../../features/categories/types/category.types";

// ─── Stat Card ────────────────────────────────────────────────────────────────
const StatCard = ({
  icon,
  label,
  value,
  gradient,
  glow,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  gradient: string;
  glow: string;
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

const Categories = () => {
  const [search, setSearch] = useState("");

  const [categories, setCategories] = useState<Category[]>([]);
  useEffect(() => { categoriesApi.getAll().then(setCategories).catch(() => {}); }, []);

  const [showModal, setShowModal] =
    useState(false);

  const [editingCategory, setEditingCategory] =
    useState<Category | null>(null);

  const [formData, setFormData] =
    useState({
      name: "",
      description: "",
      parentId: null as number | null,
      image: null as string | null,
    });

  // ── stats ──────────────────────────────────────────────────────────
  const totalCategories   = categories.length;
  const parentCategories  = categories.filter((c) => !c.parentId).length;
  const childCategories   = categories.filter((c) => !!c.parentId).length;
  const latestDate = (categories[0] as any)?.createdAt ?? "—";

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-black text-white">Catégories</h1>
          <p className="text-gray-400 mt-2">Gestion des catégories</p>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            setEditingCategory(null);
            setFormData({ name: "", description: "", parentId: null, image: null });
            setShowModal(true);
          }}
          className="h-14 px-6 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold flex items-center gap-3"
        >
          <Plus size={20} />
          Ajouter catégorie
        </motion.button>
      </div>

      {/* ── STATS CARDS ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-4 gap-5 mb-8">
        <StatCard
          icon={<Tag size={26} />}
          label="Total catégories"
          value={totalCategories}
          gradient="bg-gradient-to-br from-cyan-600/30 to-blue-700/20 border-cyan-500/20"
          glow="0 0 30px rgba(6,182,212,0.15)"
        />
        <StatCard
          icon={<Layers size={26} />}
          label="Catégories parentes"
          value={parentCategories}
          gradient="bg-gradient-to-br from-violet-600/30 to-purple-700/20 border-violet-500/20"
          glow="0 0 30px rgba(139,92,246,0.15)"
        />
        <StatCard
          icon={<GitBranch size={26} />}
          label="Sous-catégories"
          value={childCategories}
          gradient="bg-gradient-to-br from-emerald-600/30 to-teal-700/20 border-emerald-500/20"
          glow="0 0 30px rgba(16,185,129,0.15)"
        />
        <StatCard
          icon={<CalendarDays size={26} />}
          label="Dernière ajoutée"
          value={latestDate}
          gradient="bg-gradient-to-br from-amber-600/30 to-orange-700/20 border-amber-500/20"
          glow="0 0 30px rgba(245,158,11,0.15)"
        />
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Rechercher..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full h-14 rounded-2xl bg-white/5 border border-white/10 pl-14 pr-5 text-white outline-none placeholder:text-gray-500 focus:border-cyan-500/40 transition-colors"
        />
      </div>

      {/* Table */}
      <div className="rounded-3xl overflow-hidden border border-white/10 bg-white/5">

        {/* Table Header */}
        <div className="grid grid-cols-[40px_2.5fr_0.8fr_1.8fr_2fr_1fr_1.2fr] gap-4 px-6 py-4 border-b border-white/10 text-gray-400 text-sm font-semibold uppercase tracking-wider">
          <div></div>
          <div>Catégorie</div>
          <div>ID</div>
          <div>Description</div>
          <div>Parent</div>
          <div>Créé le</div>
          <div>Actions</div>
        </div>

        {/* Draggable Rows */}
        <Reorder.Group
          axis="y"
          values={filteredCategories}
          onReorder={(newOrder) => {
            if (search) return;
            setCategories(newOrder);
          }}
        >
          {filteredCategories.map((category) => (
            <Reorder.Item
              key={category.id}
              value={category}
              className="grid grid-cols-[40px_2.5fr_0.8fr_1.8fr_2fr_1fr_1.2fr] gap-4 px-6 py-4 border-b border-white/5 text-white items-center hover:bg-white/[0.03] transition-colors group cursor-default"
            >
              <div className="flex items-center justify-center text-gray-600 group-hover:text-gray-400 transition-colors cursor-grab active:cursor-grabbing">
                <GripVertical size={16} />
              </div>

              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/10 flex-shrink-0 flex items-center justify-center text-gray-500">
                  <Tag size={16} />
                </div>
                <span className="font-semibold text-white leading-tight">{category.name}</span>
              </div>

              <div className="text-gray-400 text-sm font-mono">#{category.id}</div>

              <div className="text-gray-400 text-sm truncate">{category.description || "—"}</div>

              <div className="text-gray-400 text-sm">
                {category.parentId
                  ? categories.find((c) => c.id === category.parentId)?.name ?? `#${category.parentId}`
                  : <span className="text-gray-600">—</span>
                }
              </div>

              <div className="text-gray-500 text-sm">{(category as any).createdAt ?? "—"}</div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setEditingCategory(category);
                    setFormData({
                      name: category.name,
                      description: category.description,
                      parentId: category.parentId,
                      image: (category as any).image ?? null,
                    });
                    setShowModal(true);
                  }}
                  className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-300 hover:bg-cyan-500/20 transition-colors"
                >
                  <Pencil size={15} />
                </button>

                <button
                  onClick={() => {
                    categoriesApi.delete(category.id).then(() => { setCategories(categories.filter((c) => c.id !== category.id)); toast.success("Catégorie supprimée"); }).catch(() => toast.error("Erreur suppression"));
                  }}
                  className="w-9 h-9 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-300 hover:bg-red-500/20 transition-colors"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </Reorder.Item>
          ))}
        </Reorder.Group>

        {filteredCategories.length === 0 && (
          <div className="py-16 text-center text-gray-500">Aucune catégorie trouvée</div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-5">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-xl rounded-3xl bg-[#081028] border border-white/10"
          >

            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h2 className="text-3xl font-black text-white">
                {editingCategory ? "Modifier catégorie" : "Ajouter catégorie"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">


              <input
                placeholder="Nom"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full h-14 rounded-2xl bg-white/5 border border-white/10 px-5 text-white placeholder:text-gray-500 outline-none focus:border-cyan-500/40 transition-colors"
              />

              <textarea
                placeholder="Description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full h-32 rounded-2xl bg-white/5 border border-white/10 px-5 py-4 text-white placeholder:text-gray-500 outline-none focus:border-cyan-500/40 transition-colors resize-none"
              />

              {/* ── FIX: select dropdown visible ── */}
              <select
                value={formData.parentId ?? ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    parentId: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="w-full h-14 rounded-2xl bg-[#0f172a] border border-white/10 px-5 text-white outline-none focus:border-cyan-500/40 transition-colors appearance-none cursor-pointer"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 16px center",
                }}
              >
                <option value="" style={{ backgroundColor: "#0f172a", color: "#fff" }}>
                  Aucune catégorie parent
                </option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id} style={{ backgroundColor: "#0f172a", color: "#fff" }}>
                    {c.name}
                  </option>
                ))}
              </select>

            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-white/10">
              <button
                onClick={() => {
                  if (!formData.name) {
                    toast.error("Nom obligatoire");
                    return;
                  }

                  if (editingCategory) {
                    categoriesApi.update(editingCategory.id, formData).then(updated => { setCategories(categories.map(c => c.id === editingCategory.id ? { ...c, ...updated } : c)); toast.success("Catégorie modifiée"); setShowModal(false); }).catch(() => toast.error("Erreur"));
                  } else {
                    categoriesApi.create(formData).then(created => { setCategories([created, ...categories]); toast.success("Catégorie ajoutée"); setShowModal(false); }).catch(() => toast.error("Erreur"));
                  }
                }}
                className="w-full h-14 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold hover:opacity-90 transition-opacity"
              >
                Enregistrer
              </button>
            </div>

          </motion.div>
        </div>
      )}

    </div>
  );
};

export default Categories;