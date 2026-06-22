import { useState, useEffect } from "react";
import {
  Search, Plus, Pencil, Trash2, X,
  Users2, ShieldCheck, Clock, UserCheck, Shield, KeyRound,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { useTranslation } from "../../i18n";
import { useAuth } from "../../context/AuthContext";
import { usersApi } from "../../services/api";
import { ALL_PERMISSIONS, defaultPermissions } from "../../features/users/data/users.data";
import type { User, UserRole, Permission } from "../../features/users/data/users.data";

const roleConfig = {
  ADMIN:         { label: "roleAdmin",         color: "bg-purple-500/20 text-purple-400", border: "border-purple-500/30" },
  MANAGER:       { label: "roleManager",       color: "bg-cyan-500/20 text-cyan-400",     border: "border-cyan-500/30" },
  CAISSIER:      { label: "roleCaissier",      color: "bg-blue-500/20 text-blue-400",     border: "border-blue-500/30" },
  STOCK_MANAGER: { label: "roleStock",         color: "bg-orange-500/20 text-orange-400", border: "border-orange-500/30" },
};

const UsersPage = () => {
  const { t } = useTranslation();
  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.role === "ADMIN";

  const [users, setUsers] = useState<User[]>([]);
  useEffect(() => { usersApi.getAll().then(setUsers).catch(() => {}); }, []);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showPermModal, setShowPermModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [permUser, setPermUser] = useState<User | null>(null);
  const [editedPermissions, setEditedPermissions] = useState<Permission[]>([]);
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetUserId, setResetUserId]       = useState<number | null>(null);
  const [resetUserName, setResetUserName]   = useState("");
  const [newPassword, setNewPassword]       = useState("");
  const [showNewPw, setShowNewPw]           = useState(false);

  const [formData, setFormData] = useState({
    nom: "", prenom: "", email: "", motDePasse: "",
    role: "CAISSIER" as UserRole,
    telephone: "", statut: "ACTIF" as "ACTIF" | "INACTIF",
  });

  const filteredUsers = users.filter((u) =>
    `${u.nom} ${u.prenom} ${u.email}`.toLowerCase().includes(search.toLowerCase())
  );

  const totalUsers    = users.length;
  const activeUsers   = users.filter((u) => u.statut === "ACTIF").length;
  const adminUsers    = users.filter((u) => u.role === "ADMIN").length;
  const inactiveUsers = users.filter((u) => u.statut === "INACTIF").length;

  const openAddModal = () => {
    setEditingUser(null);
    setAvatarPreview("");
    setFormData({ nom: "", prenom: "", email: "", motDePasse: "", role: "CAISSIER", telephone: "", statut: "ACTIF" });
    setShowModal(true);
  };

  const openEditModal = (user: User) => {
    setEditingUser(user);
    setAvatarPreview("");
    setFormData({
      nom: user.nom, prenom: user.prenom, email: user.email,
      motDePasse: user.motDePasse, role: user.role,
      telephone: user.telephone, statut: user.statut,
    });
    setShowModal(true);
  };

  const openPermModal = (user: User) => {
    setPermUser(user);
    setEditedPermissions([...user.permissions]);
    setShowPermModal(true);
  };

  const handleDelete = async (id: number) => {
try { await usersApi.delete(id); setUsers(users.filter(u => u.id !== id)); toast.success(t("userDeleted")); }
    catch { toast.error("Erreur suppression"); }
  };

  const openResetModal = (user: User) => {
    setResetUserId(user.id);
    setResetUserName(`${user.prenom} ${user.nom}`);
    setNewPassword("");
    setShowResetModal(true);
  };

  const handleResetPassword = async () => {
    if (!newPassword || newPassword.length < 4) { toast.error("Mot de passe trop court (min 4 caractères)"); return; }
    try {
      await usersApi.resetPassword(resetUserId!, newPassword);
      toast.success(`Mot de passe réinitialisé pour ${resetUserName}`);
      setShowResetModal(false);
    } catch { toast.error("Erreur lors de la réinitialisation"); }
  };

  const handleSubmit = async () => {
    if (!formData.nom || !formData.prenom || !formData.email) {
      toast.error(t("fillRequiredFields"));
      return;
    }
    try {
      if (editingUser) {
        const updated = await usersApi.update(editingUser.id, {
          nom:        formData.nom,
          prenom:     formData.prenom,
          email:      formData.email,
          telephone:  formData.telephone,
          role:       formData.role,
          statut:     formData.statut,
          motDePasse: formData.motDePasse || undefined,
        });
        setUsers(users.map(u => u.id === editingUser.id ? { ...u, ...updated } : u));
        toast.success(t("userModified"));
      } else {
        if (!formData.motDePasse) { toast.error("Mot de passe obligatoire"); return; }
        const created = await usersApi.create({
          nom:        formData.nom,
          prenom:     formData.prenom,
          email:      formData.email,
          motDePasse: formData.motDePasse,
          role:       formData.role,
          telephone:  formData.telephone,
        });
        setUsers([created, ...users]);
        toast.success(t("userAdded"));
      }
      setShowModal(false);
    } catch { toast.error("Erreur lors de la sauvegarde"); }
  };

  const handleSavePermissions = () => {
    if (!permUser) return;
    setUsers(users.map((u) =>
      u.id === permUser.id ? { ...u, permissions: editedPermissions } : u
    ));
    toast.success(t("permissionsUpdated"));
    setShowPermModal(false);
  };

  const togglePerm = (perm: Permission) => {
    setEditedPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  return (
    <div className="p-8 space-y-8">

      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black text-white">{t("usersManagement")}</h1>
          <p className="text-gray-400 mt-2">{t("accessAdminSellora")}</p>
        </div>
        {isAdmin && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={openAddModal}
            className="h-14 px-6 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold flex items-center gap-3 shadow-2xl"
          >
            <Plus size={20} />
            {t("addUser")}
          </motion.button>
        )}
      </div>

      {/* STATS */}
      <div className="grid grid-cols-4 gap-5">
        {[
          { label: t("totalUsers"),    value: totalUsers,    icon: Users2,     gradient: "from-cyan-500/20 to-blue-600/10",    iconBg: "bg-cyan-500/20",   iconColor: "text-cyan-400",   glow: "bg-cyan-500/10" },
          { label: t("active"),        value: activeUsers,   icon: UserCheck,  gradient: "from-green-500/20 to-emerald-600/10", iconBg: "bg-green-500/20",  iconColor: "text-green-400",  glow: "bg-green-500/10" },
          { label: t("admins"),        value: adminUsers,    icon: ShieldCheck,gradient: "from-purple-500/20 to-violet-600/10", iconBg: "bg-purple-500/20", iconColor: "text-purple-400", glow: "bg-purple-500/10" },
          { label: t("inactive"),      value: inactiveUsers, icon: Clock,      gradient: "from-red-500/20 to-pink-600/10",      iconBg: "bg-red-500/20",    iconColor: "text-red-400",    glow: "bg-red-500/10" },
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
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("searchByNameEmail")}
          className="w-full h-14 rounded-2xl bg-white/5 border border-white/10 pl-14 pr-5 outline-none text-white placeholder:text-gray-500"
        />
      </div>

      {/* TABLE */}
      <div className="rounded-3xl overflow-hidden border border-white/10 bg-white/5 backdrop-blur-2xl">
        <div className={`grid ${isAdmin ? "grid-cols-7" : "grid-cols-6"} px-6 py-5 bg-white/5 text-gray-400 font-semibold border-b border-white/10 text-sm`}>
          <div className="col-span-2">{t("user")}</div>
          <div>{t("role")}</div>
          <div>{t("phone")}</div>
          <div>{t("status")}</div>
          <div>{t("lastLogin")}</div>
          {isAdmin && <div>{t("actions")}</div>}
        </div>

        <AnimatePresence>
          {filteredUsers.map((user, i) => {
            const role = roleConfig[user.role];
            return (
              <motion.div
                key={user.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: i * 0.05 }}
                className={`grid ${isAdmin ? "grid-cols-7" : "grid-cols-6"} items-center px-6 py-4 border-b border-white/5 hover:bg-white/5 transition`}
              >
                {/* USER */}
                <div className="col-span-2 flex items-center gap-4">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center text-gray-400 font-bold text-sm">
                      {(user.prenom?.[0] ?? "") + (user.nom?.[0] ?? "")}
                    </div>
                    <div className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-[#081028] ${user.statut === "ACTIF" ? "bg-green-400" : "bg-gray-500"}`} />
                  </div>
                  <div>
                    <p className="text-white font-bold">{user.prenom} {user.nom}</p>
                    <p className="text-gray-400 text-xs">{user.email}</p>
                  </div>
                </div>

                {/* ROLE */}
                <div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${role.color} ${role.border}`}>
                    {t(role.label as any)}
                  </span>
                </div>

                {/* TELEPHONE */}
                <div className="text-gray-400 text-sm">{user.telephone}</div>

                {/* STATUT */}
                <div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    user.statut === "ACTIF" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                  }`}>
                    {user.statut === "ACTIF" ? t("active") : t("inactive")}
                  </span>
                </div>

                {/* LAST LOGIN */}
                <div className="text-gray-400 text-sm">{user.lastLogin}</div>

                {/* ACTIONS — ADMIN ONLY */}
                {isAdmin && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openPermModal(user)}
                      className="w-9 h-9 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 flex items-center justify-center transition-colors border border-purple-500/20"
                      title={t("managePermissions")}
                    >
                      <Shield size={14} className="text-purple-400" />
                    </button>
                    <button
                      onClick={() => openResetModal(user)}
                      className="w-9 h-9 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 flex items-center justify-center transition-colors border border-amber-500/20"
                      title="Réinitialiser mot de passe"
                    >
                      <KeyRound size={14} className="text-amber-400" />
                    </button>
                    <button
                      onClick={() => openEditModal(user)}
                      className="w-9 h-9 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 flex items-center justify-center transition-colors border border-cyan-500/20"
                      title={t("edit")}
                    >
                      <Pencil size={14} className="text-cyan-400" />
                    </button>
                    <button
                      onClick={() => handleDelete(user.id)}
                      className="w-9 h-9 rounded-xl bg-red-500/10 hover:bg-red-500/20 flex items-center justify-center transition-colors border border-red-500/20"
                      title={t("delete")}
                    >
                      <Trash2 size={14} className="text-red-400" />
                    </button>
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* MODAL AJOUTER/MODIFIER */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              className="w-full max-w-2xl rounded-3xl bg-[#081028] border border-white/10 p-8 max-h-[90vh] overflow-auto"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-black text-white">
                  {editingUser ? t("editUser") : t("newUser")}
                </h2>
                <button onClick={() => setShowModal(false)} className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:text-white">
                  <X size={22} />
                </button>
              </div>


              <div className="grid grid-cols-2 gap-5">
                {[
                  { label: t("lastName"),  key: "nom",      placeholder: "Ex: Benali",         required: true },
                  { label: t("firstName"), key: "prenom",   placeholder: "Ex: Ahmed",          required: true },
                  { label: t("email"),     key: "email",    placeholder: "email@sellora.com",  required: true },
                  { label: t("phone"),     key: "telephone",placeholder: "+212 6XX XXX XXX",   required: false },
                ].map(({ label, key, placeholder, required }) => (
                  <div key={key}>
                    <label className="text-gray-300 text-sm block mb-2 font-semibold">
                      {label} {required && <span className="text-red-400">*</span>}
                    </label>
                    <input
                      type="text"
                      value={formData[key as keyof typeof formData] as string}
                      onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                      placeholder={placeholder}
                      className="w-full h-12 rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 text-white outline-none text-sm"
                    />
                  </div>
                ))}

                <div>
                  <label className="text-gray-300 text-sm block mb-2 font-semibold">{t("password")}</label>
                  <input
                    type="password"
                    value={formData.motDePasse}
                    onChange={(e) => setFormData({ ...formData, motDePasse: e.target.value })}
                    placeholder="••••••••"
                    className="w-full h-12 rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 text-white outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="text-gray-300 text-sm block mb-2 font-semibold">{t("role")}</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                    className="w-full h-12 rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 text-white outline-none text-sm"
                  >
                    <option value="ADMIN"         className="bg-[#0f1e3d]">{t("roleAdmin")}</option>
                    <option value="MANAGER"       className="bg-[#0f1e3d]">{t("roleManager")}</option>
                    <option value="CAISSIER"      className="bg-[#0f1e3d]">{t("roleCaissier")}</option>
                    <option value="STOCK_MANAGER" className="bg-[#0f1e3d]">{t("roleStock")}</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="text-gray-300 text-sm block mb-2 font-semibold">{t("status")}</label>
                  <div className="flex gap-3">
                    {(["ACTIF", "INACTIF"] as const).map((s) => (
                      <button
                        key={s}
                        onClick={() => setFormData({ ...formData, statut: s })}
                        className={`flex-1 h-12 rounded-2xl text-sm font-bold border transition-all ${
                          formData.statut === s
                            ? s === "ACTIF" ? "bg-green-500/20 text-green-400 border-green-500/40" : "bg-red-500/20 text-red-400 border-red-500/40"
                            : "bg-white/5 text-gray-400 border-white/10"
                        }`}
                      >
                        {s === "ACTIF" ? t("active") : t("inactive")}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                onClick={handleSubmit}
                className="w-full mt-8 h-14 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold hover:opacity-90 transition-opacity"
              >
                {editingUser ? t("edit") : t("addUser")}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL PERMISSIONS */}
      <AnimatePresence>
        {showPermModal && permUser && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              className="w-full max-w-2xl rounded-3xl bg-[#081028] border border-white/10 p-8 max-h-[90vh] overflow-auto"
            >
              {/* HEADER */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-black text-white">{t("permissions")}</h2>
                  <p className="text-gray-400 text-sm mt-1">
                    {permUser.prenom} {permUser.nom} —
                    <span className={`ml-2 px-2 py-0.5 rounded-lg text-xs font-bold border ${roleConfig[permUser.role].color} ${roleConfig[permUser.role].border}`}>
                      {t(roleConfig[permUser.role].label as any)}
                    </span>
                  </p>
                </div>
                <button onClick={() => setShowPermModal(false)} className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:text-white">
                  <X size={22} />
                </button>
              </div>

              {/* USER INFO */}
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center text-gray-400 font-bold text-sm flex-shrink-0">
                  {(permUser.prenom?.[0] ?? "") + (permUser.nom?.[0] ?? "")}
                </div>
                <div className="flex-1">
                  <p className="text-white font-bold">{permUser.prenom} {permUser.nom}</p>
                  <p className="text-gray-400 text-sm">{permUser.email}</p>
                </div>
                <div className="text-right">
                  <p className="text-cyan-400 font-black text-2xl">{editedPermissions.length}</p>
                  <p className="text-gray-500 text-xs">/ {ALL_PERMISSIONS.length} permissions</p>
                </div>
              </div>

              {/* QUICK ACTIONS */}
              <div className="flex gap-3 mb-5">
                <button
                  onClick={() => setEditedPermissions(ALL_PERMISSIONS.map((p) => p.key))}
                  className="flex-1 h-10 rounded-2xl bg-cyan-500/10 text-cyan-400 text-sm font-bold border border-cyan-500/20 hover:bg-cyan-500/20 transition-colors"
                >
                  {t("enableAll")}
                </button>
                <button
                  onClick={() => setEditedPermissions(defaultPermissions[permUser.role])}
                  className="flex-1 h-10 rounded-2xl bg-purple-500/10 text-purple-400 text-sm font-bold border border-purple-500/20 hover:bg-purple-500/20 transition-colors"
                >
                  {t("resetByRole")}
                </button>
                <button
                  onClick={() => setEditedPermissions([])}
                  className="flex-1 h-10 rounded-2xl bg-red-500/10 text-red-400 text-sm font-bold border border-red-500/20 hover:bg-red-500/20 transition-colors"
                >
                  {t("disableAll")}
                </button>
              </div>

              {/* PERMISSIONS GRID */}
              <div className="grid grid-cols-3 gap-3 mb-8">
                {ALL_PERMISSIONS.map((perm) => {
                  const isActive = editedPermissions.includes(perm.key);
                  return (
                    <motion.button
                      key={perm.key}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => togglePerm(perm.key)}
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

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSavePermissions}
                className="w-full h-14 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold hover:opacity-90 transition-opacity"
              >
                {t("savePermissions")}
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* RESET PASSWORD MODAL */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-3xl bg-[#081028] border border-white/10 p-8"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-black text-white">Réinitialiser mot de passe</h2>
                <p className="text-gray-400 text-sm mt-1">{resetUserName}</p>
              </div>
              <button onClick={() => setShowResetModal(false)} className="text-gray-400 hover:text-white">
                <X size={22} />
              </button>
            </div>

            <div className="mb-6">
              <label className="text-gray-300 text-sm block mb-2">Nouveau mot de passe</label>
              <div className="flex items-center bg-white/5 border border-white/10 rounded-2xl px-4 h-14 gap-3">
                <KeyRound size={18} className="text-amber-400 flex-shrink-0" />
                <input
                  type={showNewPw ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleResetPassword()}
                  placeholder="Nouveau mot de passe..."
                  className="bg-transparent outline-none w-full text-white placeholder:text-gray-500"
                />
                <button onClick={() => setShowNewPw(!showNewPw)} className="text-gray-400 hover:text-white flex-shrink-0">
                  {showNewPw ? <X size={16} /> : <KeyRound size={16} />}
                </button>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowResetModal(false)}
                className="flex-1 h-12 rounded-2xl bg-white/5 border border-white/10 text-gray-300 font-semibold hover:bg-white/10 transition"
              >
                Annuler
              </button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleResetPassword}
                className="flex-1 h-12 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold flex items-center justify-center gap-2"
              >
                <KeyRound size={16} />
                Réinitialiser
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
};

export default UsersPage;