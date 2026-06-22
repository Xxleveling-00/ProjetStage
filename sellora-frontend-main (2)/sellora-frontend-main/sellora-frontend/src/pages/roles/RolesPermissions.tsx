import { useState, useEffect } from "react";
import { Plus, Search, Shield, Users, UserCheck, UserX, X, Camera, Lock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { useTranslation } from "../../i18n";
import { usersApi } from "../../services/api";
import type { Permission } from "../../features/roles/types/roles.types";
import type { ActorRole, ActorStatus } from "../../features/roles/types/roles.types";

// Adapter: map User from API to Actor shape
interface Actor {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  password: string;
  role: ActorRole;
  status: ActorStatus;
  avatar: string;
  permissions: Permission[];
  createdAt: string;
}

// Permissions labels are dynamically translated via i18n
const ALL_PERMISSIONS: { key: Permission; label: string; icon: string }[] = [
  { key: "dashboard",  label: "dashboard",    icon: "📊" },
  { key: "products",   label: "products",     icon: "📦" },
  { key: "categories", label: "categories",   icon: "🗂️" },
  { key: "clients",    label: "clients",      icon: "👥" },
  { key: "suppliers",  label: "suppliers",    icon: "🚚" },
  { key: "achats",     label: "achats",       icon: "🛍️" },
  { key: "ventes",     label: "ventes",       icon: "🛒" },
  { key: "invoices",   label: "invoices",     icon: "🧾" },
  { key: "devis",      label: "devis",        icon: "📋" },
  { key: "returns",    label: "returns",      icon: "↩️" },
  { key: "stock",      label: "stock",        icon: "🏭" },
  { key: "users",      label: "users",        icon: "👤" },
  { key: "roles",      label: "roles",        icon: "🔐" },
  { key: "reports",    label: "reports",      icon: "📈" },
  { key: "settings",   label: "settings",     icon: "⚙️" },
];

// Role configs - labels will be translated dynamically
const roleConfig: Record<string, { label: string; color: string; border: string }> = {
  ADMIN:         { label: "roleAdmin",         color: "bg-purple-500/20 text-purple-400", border: "border-purple-500/30" },
  MANAGER:       { label: "roleManager",       color: "bg-cyan-500/20 text-cyan-400",     border: "border-cyan-500/30" },
  CAISSIER:      { label: "roleCaissier",      color: "bg-blue-500/20 text-blue-400",     border: "border-blue-500/30" },
  STOCK_MANAGER: { label: "roleStockManager",  color: "bg-orange-500/20 text-orange-400", border: "border-orange-500/30" },
};

const defaultPermissions: Record<string, Permission[]> = {
  ADMIN:         ALL_PERMISSIONS.map((p) => p.key),
  MANAGER:       ["dashboard", "products", "categories", "clients", "suppliers", "achats", "stock", "reports"],
  CAISSIER:      ["dashboard", "ventes", "stock"],
  STOCK_MANAGER: ["dashboard", "stock", "products", "achats"],
};

const getRoleConfig = (role: string) =>
  roleConfig[role] ?? { label: role, color: "bg-gray-500/20 text-gray-400", border: "border-gray-500/30" };

const RolesPermissions = () => {
  const { t } = useTranslation();
  const [actors, setActors] = useState<Actor[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    usersApi.getAll().then(users => {
      setActors(users.map(u => ({
        id:          u.id,
        firstName:   u.prenom,
        lastName:    u.nom,
        phone:       u.telephone,
        email:       u.email,
        password:    "",
        role:        u.role as ActorRole,
        status:      (u.statut === "ACTIF" ? "ACTIVE" : "INACTIVE") as ActorStatus,
        avatar:      u.avatar || `https://i.pravatar.cc/150?u=${u.id}`,
        permissions: u.permissions ?? [],
        createdAt:   u.createdAt,
      })));
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingActor, setEditingActor] = useState<Actor | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const [, setAvatarFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    password: "",
    role: "",
    status: "ACTIVE" as ActorStatus,
  });

  const [selectedPermissions, setSelectedPermissions] = useState<Permission[]>(
    defaultPermissions["CAISSIER"]
  );

  const filteredActors = actors.filter((a) =>
    `${a.firstName} ${a.lastName} ${a.email} ${a.role}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalActive   = actors.filter((a) => a.status === "ACTIVE").length;
  const totalInactive = actors.filter((a) => a.status === "INACTIVE").length;

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setAvatarPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const togglePermission = (perm: Permission) => {
    setSelectedPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  const handleRoleChange = (role: string) => {
    setFormData((prev) => ({ ...prev, role }));
    const defaultPerms = defaultPermissions[role];
    if (defaultPerms) setSelectedPermissions(defaultPerms);
  };

  const openAdd = () => {
    setEditingActor(null);
    setAvatarPreview("");
    setAvatarFile(null);
    setFormData({ firstName: "", lastName: "", phone: "", email: "", password: "", role: "", status: "ACTIVE" });
    setSelectedPermissions([]);
    setShowModal(true);
  };

  const openEdit = (actor: Actor) => {
    setEditingActor(actor);
    setAvatarPreview(actor.avatar);
    setAvatarFile(null);
    setFormData({
      firstName: actor.firstName,
      lastName:  actor.lastName,
      phone:     actor.phone,
      email:     actor.email,
      password:  actor.password,
      role:      actor.role,
      status:    actor.status,
    });
    setSelectedPermissions(actor.permissions);
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await usersApi.delete(id);
      setActors(actors.filter((a) => a.id !== id));
      toast.success(t("actorDeleted"));
    } catch { toast.error("Erreur suppression"); }
  };

  const handleSubmit = async () => {
    if (!formData.firstName) { toast.error("Prenom obligatoire"); return; }
    if (!formData.lastName)  { toast.error("Nom obligatoire"); return; }
    if (!formData.email)     { toast.error("Email obligatoire"); return; }
    if (!formData.role)      { toast.error("Role obligatoire — choisissez un role"); return; }

    setIsSubmitting(true);
    try {
      if (editingActor) {
        const updated = await usersApi.update(editingActor.id, {
          nom:        formData.lastName,
          prenom:     formData.firstName,
          email:      formData.email,
          telephone:  formData.phone,
          role:       formData.role,
          statut:     formData.status === "ACTIVE" ? "ACTIF" : "INACTIF",
          motDePasse: formData.password || undefined,
        });
        setActors(actors.map(a => a.id === editingActor.id ? {
          ...a, firstName: updated.prenom, lastName: updated.nom,
          email: updated.email, phone: updated.telephone,
          role: updated.role as ActorRole,
          status: (updated.statut === "ACTIF" ? "ACTIVE" : "INACTIVE") as ActorStatus,
          permissions: selectedPermissions,
        } : a));
        toast.success(t("actorModified"));
      } else {
        if (!formData.password) { toast.error("Mot de passe obligatoire"); return; }
        const created = await usersApi.create({
          nom:        formData.lastName,
          prenom:     formData.firstName,
          email:      formData.email,
          motDePasse: formData.password,
          role:       formData.role,
          telephone:  formData.phone,
        });
        setActors([{
          id:          created.id,
          firstName:   created.prenom,
          lastName:    created.nom,
          phone:       created.telephone,
          email:       created.email,
          password:    "",
          role:        created.role as ActorRole,
          status:      "ACTIVE" as ActorStatus,
          avatar:      created.avatar || `https://i.pravatar.cc/150?u=${created.id}`,
          permissions: selectedPermissions,
          createdAt:   created.createdAt,
        }, ...actors]);
        toast.success(t("actorAdded"));
      }
      setShowModal(false);
    } catch (err: any) {
      toast.error(err.message || "Erreur lors de la sauvegarde");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-8 space-y-8">

      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black text-white">{t("rolesPermissions")}</h1>
          <p className="text-gray-400 mt-2">{t("accessManagement")}</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={openAdd}
          className="h-14 px-6 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold flex items-center gap-3 shadow-2xl"
        >
          <Plus size={20} />
          {t("addActor")}
        </motion.button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-4 gap-5">
        {[
          { label: t("totalActors"),     value: actors.length,          icon: Users,     gradient: "from-cyan-500/20 to-blue-600/10",    iconBg: "bg-cyan-500/20",   iconColor: "text-cyan-400",   glow: "bg-cyan-500/10" },
          { label: t("active"),          value: totalActive,            icon: UserCheck, gradient: "from-green-500/20 to-emerald-600/10", iconBg: "bg-green-500/20",  iconColor: "text-green-400",  glow: "bg-green-500/10" },
          { label: t("inactive"),        value: totalInactive,          icon: UserX,     gradient: "from-red-500/20 to-pink-600/10",      iconBg: "bg-red-500/20",    iconColor: "text-red-400",    glow: "bg-red-500/10" },
          { label: t("permissions"),     value: ALL_PERMISSIONS.length, icon: Shield,    gradient: "from-yellow-500/20 to-orange-600/10", iconBg: "bg-yellow-500/20", iconColor: "text-yellow-400", glow: "bg-yellow-500/10" },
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

      {/* SEARCH */}
      <div className="relative">
        <Search size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder={t("searchByNameEmailRole")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full h-14 rounded-2xl bg-white/5 border border-white/10 pl-14 pr-5 text-white outline-none placeholder:text-gray-500"
        />
      </div>

      {/* TABLE */}
      <div className="rounded-3xl overflow-hidden border border-white/10 bg-white/5 backdrop-blur-2xl">
        <div className="grid grid-cols-7 gap-4 px-8 py-5 border-b border-white/10 text-gray-400 font-semibold text-sm">
          <div className="col-span-2">{t("actor")}</div>
          <div>{t("phone")}</div>
          <div>{t("role")}</div>
          <div>{t("permissions")}</div>
          <div>{t("status")}</div>
          <div>{t("actions")}</div>
        </div>

        <AnimatePresence>
          {filteredActors.map((actor, i) => {
            const role = getRoleConfig(actor.role);
            return (
              <motion.div
                key={actor.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: i * 0.05 }}
                className="grid grid-cols-7 gap-4 items-center px-8 py-4 border-b border-white/5 hover:bg-white/5 transition group"
              >
                {/* ACTEUR */}
                <div className="col-span-2 flex items-center gap-3">
                  <div className="relative">
                    <img
                      src={actor.avatar}
                      alt={actor.firstName}
                      className="w-12 h-12 rounded-2xl object-cover border border-white/10 group-hover:border-cyan-500/30 transition-colors"
                    />
                    <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-[#081028] ${actor.status === "ACTIVE" ? "bg-green-400" : "bg-gray-500"}`} />
                  </div>
                  <div>
                    <p className="text-white font-bold text-sm">{actor.firstName} {actor.lastName}</p>
                    <p className="text-gray-500 text-xs">{actor.email}</p>
                  </div>
                </div>

                {/* PHONE */}
                <div className="text-gray-400 text-sm">{actor.phone}</div>

                {/* ROLE */}
                <div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${role.color} ${role.border}`}>
                    {t(role.label as any)}
                  </span>
                </div>

                {/* PERMISSIONS */}
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-1">
                    {actor.permissions.slice(0, 4).map((perm) => {
                      const p = ALL_PERMISSIONS.find((x) => x.key === perm);
                      return (
                        <div
                          key={perm}
                          title={p?.label}
                          className="w-7 h-7 rounded-lg bg-white/10 border border-white/10 flex items-center justify-center text-xs"
                        >
                          {p?.icon}
                        </div>
                      );
                    })}
                  </div>
                  {actor.permissions.length > 4 && (
                    <span className="text-gray-400 text-xs">+{actor.permissions.length - 4}</span>
                  )}
                </div>

                {/* STATUT */}
                <div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    actor.status === "ACTIVE"
                      ? "bg-green-500/20 text-green-400"
                      : "bg-red-500/20 text-red-400"
                  }`}>
                    {actor.status === "ACTIVE" ? t("active") : t("inactive")}
                  </span>
                </div>

                {/* ACTIONS */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEdit(actor)}
                    className="px-3 h-9 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 text-xs font-bold border border-cyan-500/20 transition-colors"
                  >
                    {t("edit")}
                  </button>
                  <button
                    onClick={() => handleDelete(actor.id)}
                    className="w-9 h-9 rounded-xl bg-red-500/10 hover:bg-red-500/20 flex items-center justify-center border border-red-500/20 transition-colors"
                  >
                    <X size={14} className="text-red-400" />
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
              className="w-full max-w-3xl rounded-3xl bg-[#081028] border border-white/10 p-8 max-h-[90vh] overflow-auto"
            >

              {/* MODAL HEADER */}
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-black text-white">
                  {editingActor ? t("editActor") : t("newActor")}
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:text-white"
                >
                  <X size={22} />
                </button>
              </div>

              {/* AVATAR */}
              <div className="flex justify-center mb-8">
                <div className="relative">
                  <div className="w-24 h-24 rounded-3xl overflow-hidden border-2 border-white/10 bg-white/5">
                    {avatarPreview ? (
                      <img src={avatarPreview} alt="avatar" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-500">
                        <Shield size={32} />
                      </div>
                    )}
                  </div>
                  <label className="absolute -bottom-2 -right-2 w-9 h-9 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center cursor-pointer shadow-lg">
                    <Camera size={15} className="text-white" />
                    <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                  </label>
                </div>
              </div>

              {/* FORM */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                {[
                  { label: t("lastName"),  key: "lastName",  placeholder: "Ex: Alaoui" },
                  { label: t("firstName"), key: "firstName", placeholder: "Ex: Ahmed" },
                  { label: t("email"),     key: "email",     placeholder: "email@sellora.com" },
                  { label: t("phone"),     key: "phone",     placeholder: "+212 6XX XXX XXX" },
                ].map(({ label, key, placeholder }) => (
                  <div key={key}>
                    <label className="text-gray-300 text-sm block mb-2 font-semibold">{label}</label>
                    <input
                      type="text"
                      value={formData[key as keyof typeof formData] as string}
                      onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                      placeholder={placeholder}
                      className="w-full h-12 rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 text-white outline-none text-sm"
                    />
                  </div>
                ))}

                {/* PASSWORD */}
                <div>
                  <label className="text-gray-300 text-sm block mb-2 font-semibold">{t("password")}</label>
                  <div className="relative">
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="••••••••"
                      className="w-full h-12 rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 pr-10 text-white outline-none text-sm"
                    />
                    <Lock size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500" />
                  </div>
                </div>

                {/* STATUT */}
                <div>
                  <label className="text-gray-300 text-sm block mb-2 font-semibold">{t("status")}</label>
                  <div className="flex gap-2 h-12">
                    {(["ACTIVE", "INACTIVE"] as ActorStatus[]).map((s) => (
                      <button
                        key={s}
                        onClick={() => setFormData({ ...formData, status: s })}
                        className={`flex-1 rounded-2xl text-xs font-bold border transition-all ${
                          formData.status === s
                            ? s === "ACTIVE"
                              ? "bg-green-500/20 text-green-400 border-green-500/40"
                              : "bg-red-500/20 text-red-400 border-red-500/40"
                            : "bg-white/5 text-gray-400 border-white/10"
                        }`}
                      >
                        {s === "ACTIVE" ? t("active") : t("inactive")}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* ROLE — INPUT LIBRE */}
              <div className="mb-6">
                <label className="text-gray-300 text-sm block mb-2 font-semibold">
                  {t("role")} <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  placeholder="Ex: COMPTABLE, LIVREUR, RH, TECHNICIEN..."
                  className="w-full h-12 rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 text-white outline-none text-sm mb-3"
                />
                <p className="text-gray-500 text-xs mb-2">{t("quickSuggestions")}:</p>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(roleConfig).map((r) => {
                    const cfg = roleConfig[r];
                    return (
                      <button
                        key={r}
                        onClick={() => handleRoleChange(r)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                          formData.role === r
                            ? `${cfg.color} ${cfg.border}`
                            : "bg-white/5 text-gray-400 border-white/10 hover:border-white/20"
                        }`}
                      >
                        {t(cfg.label as any)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* PERMISSIONS */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-gray-300 text-sm font-semibold">
                    {t("permissions")}
                    <span className="ml-2 text-cyan-400 font-black">
                      {selectedPermissions.length}/{ALL_PERMISSIONS.length}
                    </span>
                  </label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelectedPermissions(ALL_PERMISSIONS.map((p) => p.key))}
                      className="px-3 py-1 rounded-xl bg-cyan-500/10 text-cyan-400 text-xs font-bold border border-cyan-500/20 hover:bg-cyan-500/20 transition-colors"
                    >
                      {t("enableAll")}
                    </button>
                    <button
                      onClick={() => setSelectedPermissions([])}
                      className="px-3 py-1 rounded-xl bg-red-500/10 text-red-400 text-xs font-bold border border-red-500/20 hover:bg-red-500/20 transition-colors"
                    >
                      {t("disableAll")}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {ALL_PERMISSIONS.map((perm) => {
                    const isActive = selectedPermissions.includes(perm.key);
                    return (
                      <motion.button
                        key={perm.key}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => togglePermission(perm.key)}
                        className={`flex items-center gap-3 h-12 px-4 rounded-2xl text-sm font-semibold border transition-all ${
                          isActive
                            ? "bg-cyan-500/20 text-white border-cyan-500/40"
                            : "bg-white/5 text-gray-500 border-white/10 hover:border-white/20"
                        }`}
                      >
                        <span className="text-base">{perm.icon}</span>
                        <span className="flex-1 text-left text-xs">{t(perm.label as any)}</span>
                        <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 transition-all ${
                          isActive ? "bg-cyan-400 border-cyan-400" : "border-gray-600"
                        }`} />
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* SUBMIT */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="w-full h-14 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold hover:opacity-90 transition-opacity disabled:opacity-60"
              >
                {isSubmitting ? "En cours..." : editingActor ? t("editActor") : t("addActor")}
              </motion.button>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default RolesPermissions;