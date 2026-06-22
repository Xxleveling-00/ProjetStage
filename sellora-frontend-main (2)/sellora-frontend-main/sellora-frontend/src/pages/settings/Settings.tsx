import {
  Bell, Moon, Sun, Globe, Shield, UserCircle2, Save,
  Lock, Eye, EyeOff, Palette, Monitor, Smartphone,
  CheckCircle, Languages, Volume2, VolumeX,
  Users, Plus, Trash2, Pencil, X, Camera,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { useSettings } from "../../context/SettingsContext";
import { useTranslation } from "../../i18n";
import { usersData } from "../../features/users/data/users.data";
import type { User, UserRole } from "../../features/users/data/users.data";

// ─── Toggle ───────────────────────────────────────────────────────────────────
const Toggle = ({ value, onChange }: { value: boolean; onChange: () => void }) => (
  <button
    onClick={onChange}
    className={`relative w-14 h-7 rounded-full transition-colors duration-300 ${
      value ? "bg-gradient-to-r from-cyan-500 to-blue-600" : "bg-white/10"
    }`}
  >
    <motion.div
      animate={{ x: value ? 28 : 2 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className="absolute top-1 w-5 h-5 rounded-full bg-white shadow-md"
    />
  </button>
);

// ─── SettingRow ───────────────────────────────────────────────────────────────
const SettingRow = ({ icon, iconBg, title, description, children }: {
  icon: React.ReactNode; iconBg: string; title: string; description: string; children: React.ReactNode;
}) => (
  <div className="flex items-center justify-between py-4 border-b border-white/5 last:border-0">
    <div className="flex items-center gap-4">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${iconBg}`}>{icon}</div>
      <div>
        <p className="text-white font-semibold text-sm">{title}</p>
        <p className="text-gray-500 text-xs mt-0.5">{description}</p>
      </div>
    </div>
    {children}
  </div>
);

const roleConfig = {
  ADMIN:         { label: "Admin",         color: "bg-purple-500/20 text-purple-400 border-purple-500/30" },
  MANAGER:       { label: "Manager",       color: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30" },
  CAISSIER:      { label: "Caissier",      color: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
  STOCK_MANAGER: { label: "Stock",         color: "bg-orange-500/20 text-orange-400 border-orange-500/30" },
};

// ─────────────────────────────────────────────────────────────────────────────

const Settings = () => {
  const { user } = useAuth();
  const { darkMode, notifications, language, toggleDarkMode, toggleNotifications, setLanguage } = useSettings();
  const { t } = useTranslation();

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [compactMode, setCompactMode]   = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [newPassword, setNewPassword]   = useState("");
  const [confirmPwd, setConfirmPwd]     = useState("");
  const [activeTab, setActiveTab]       = useState<"general" | "securite" | "apparence" | "utilisateurs">("general");

  // Users management (ADMIN only)
  const [users, setUsers]               = useState<User[]>(usersData);
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser]   = useState<User | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const [, setAvatarFile]               = useState<File | null>(null);
  const [userForm, setUserForm]         = useState({
    nom: "", prenom: "", email: "", telephone: "",
    motDePasse: "", role: "CAISSIER" as UserRole,
    statut: "ACTIF" as "ACTIF" | "INACTIF",
  });

  const isAdmin = user?.role === "ADMIN";

  const handleSave = () => toast.success(t("settingsSaved"));

  const handlePasswordChange = () => {
    if (!newPassword) { toast.error(t("enterNewPassword")); return; }
    if (newPassword !== confirmPwd) { toast.error(t("passwordMismatch")); return; }
    if (newPassword.length < 6) { toast.error(t("passwordTooShort")); return; }
    toast.success(t("passwordChanged"));
    setNewPassword(""); setConfirmPwd("");
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setAvatarPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const openAddUser = () => {
    setEditingUser(null);
    setAvatarPreview("");
    setAvatarFile(null);
    setUserForm({ nom: "", prenom: "", email: "", telephone: "", motDePasse: "", role: "CAISSIER", statut: "ACTIF" });
    setShowUserModal(true);
  };

  const openEditUser = (u: User) => {
    setEditingUser(u);
    setAvatarPreview(u.avatar);
    setAvatarFile(null);
    setUserForm({ nom: u.nom, prenom: u.prenom, email: u.email, telephone: u.telephone, motDePasse: u.motDePasse, role: u.role, statut: u.statut });
    setShowUserModal(true);
  };

  const handleDeleteUser = (id: number) => {
    setUsers(users.filter((u) => u.id !== id));
    toast.success(t("userDeleted"));
  };

  const handleSubmitUser = () => {
    if (!userForm.nom || !userForm.prenom || !userForm.email) {
      toast.error(t("fillFields"));
      return;
    }
    const avatar = avatarPreview || `https://i.pravatar.cc/300?img=${Math.floor(Math.random() * 70)}`;
    if (editingUser) {
      setUsers(users.map((u) => u.id === editingUser.id ? { ...u, ...userForm, avatar } : u));
      toast.success(`${t("userModified")}`);
    } else {
      const newUser: User = {
        id: Date.now(), 
        ...userForm, 
        avatar,
        permissions: userForm.role === "ADMIN" ? ["dashboard", "products", "categories", "clients", "suppliers", "achats", "ventes", "invoices", "devis", "returns", "stock", "users", "roles", "reports", "settings"] : ["dashboard"],
        createdAt: new Date().toISOString().split("T")[0],
        lastLogin: "—",
      };
      setUsers([newUser, ...users]);
      toast.success(`${t("userAdded")}`);
    }
    setShowUserModal(false);
  };

  const tabs = [
    { key: "general",       label: t("general"),       icon: <Globe size={16} /> },
    { key: "securite",      label: t("security"),      icon: <Shield size={16} /> },
    { key: "apparence",     label: t("appearance"),     icon: <Palette size={16} /> },
    ...(isAdmin ? [{ key: "utilisateurs", label: t("users"), icon: <Users size={16} /> }] : []),
  ] as const;

  return (
    <div className="p-8">

      {/* HEADER */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-4xl font-black text-white">{t("settingsPage")}</h1>
        <p className="text-gray-400 mt-2">{t("generalConfiguration")}</p>
      </motion.div>

      <div className="grid grid-cols-[280px_1fr] gap-8">

        {/* LEFT */}
        <div className="space-y-4">

          {/* Profile Card */}
          <motion.div
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
            className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 text-center"
          >
            <motion.div
              animate={{ boxShadow: ["0 0 20px rgba(6,182,212,0.3)", "0 0 40px rgba(6,182,212,0.6)", "0 0 20px rgba(6,182,212,0.3)"] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="w-24 h-24 rounded-3xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 flex items-center justify-center text-cyan-300 mx-auto mb-4"
            >
              <UserCircle2 size={52} />
            </motion.div>
            <h2 className="text-xl font-black text-white">{user?.name ?? "Admin"}</h2>
            <p className="text-cyan-400 text-sm font-semibold mt-1">{user?.role ?? "ADMIN"}</p>
            <p className="text-gray-500 text-xs mt-1">{user?.email ?? "admin@sellora.com"}</p>
            <div className="flex items-center justify-center gap-2 mt-4 px-3 py-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
              <motion.div
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-2 h-2 rounded-full bg-emerald-400"
              />
              <span className="text-emerald-300 text-xs font-semibold">{t("online")}</span>
            </div>
          </motion.div>

          {/* Tabs */}
          <motion.div
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
            className="rounded-3xl border border-white/10 bg-white/5 p-3 space-y-1"
          >
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as typeof activeTab)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all ${
                  activeTab === tab.key
                    ? "bg-gradient-to-r from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 text-white"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                {tab.icon} {tab.label}
                {tab.key === "utilisateurs" && (
                  <span className="ml-auto bg-cyan-500/20 text-cyan-400 text-xs px-2 py-0.5 rounded-full font-bold">
                    {users.length}
                  </span>
                )}
              </button>
            ))}
          </motion.div>
        </div>

        {/* RIGHT */}
        <AnimatePresence mode="wait">

          {/* GÉNÉRAL */}
          {activeTab === "general" && (
            <motion.div key="general"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="space-y-5"
            >
              <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-6">
                <h3 className="text-lg font-black text-white mb-2">{t("applicationSettings")}</h3>
                <p className="text-gray-500 text-sm mb-5">{t("generalPreferences")}</p>
                <SettingRow icon={<Languages size={20} className="text-cyan-300" />} iconBg="bg-cyan-500/20" title={t("languageLabel")} description={t("languageDescription")}>
                  <select value={language} onChange={(e) => setLanguage(e.target.value as "FR" | "AR")}
                    className="bg-[#0f172a] border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none">
                    <option value="FR" style={{ backgroundColor: "#0f172a" }}>🇫🇷 Français</option>
                    <option value="AR" style={{ backgroundColor: "#0f172a" }}>🇲🇦 العربية</option>
                  </select>
                </SettingRow>
                <SettingRow icon={<Bell size={20} className="text-emerald-300" />} iconBg="bg-emerald-500/20" title={t("notifications")} description={notifications ? t("enabled") : t("disabled")}>
                  <Toggle value={notifications} onChange={toggleNotifications} />
                </SettingRow>
                <SettingRow icon={soundEnabled ? <Volume2 size={20} className="text-violet-300" /> : <VolumeX size={20} className="text-gray-400" />} iconBg="bg-violet-500/20" title={t("sounds")} description={soundEnabled ? t("soundsEnabled") : t("soundsDisabled")}>
                  <Toggle value={soundEnabled} onChange={() => setSoundEnabled((p) => !p)} />
                </SettingRow>
                <SettingRow icon={<Smartphone size={20} className="text-amber-300" />} iconBg="bg-amber-500/20" title={t("compactMode")} description={t("condensedDashboard")}>
                  <Toggle value={compactMode} onChange={() => setCompactMode((p) => !p)} />
                </SettingRow>
              </div>
              <button onClick={handleSave} className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
                <Save size={18} /> {t("saveSettings")}
              </button>
            </motion.div>
          )}

          {/* SÉCURITÉ */}
          {activeTab === "securite" && (
            <motion.div key="securite"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="space-y-5"
            >
              <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-6">
                <h3 className="text-lg font-black text-white mb-2">{t("accountSecurity")}</h3>
                <p className="text-gray-500 text-sm mb-6">{t("manageLogin")}</p>
                <div className="rounded-2xl bg-white/5 border border-white/10 p-4 mb-5 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-500/20 flex items-center justify-center text-blue-300">
                    <UserCircle2 size={24} />
                  </div>
                  <div>
                    <p className="text-white font-bold">{user?.name ?? "Admin"}</p>
                    <p className="text-gray-400 text-sm">{user?.email ?? "admin@sellora.com"}</p>
                  </div>
                  <span className="ml-auto px-3 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-500/20 text-cyan-300 text-xs font-bold">
                    {user?.role ?? "ADMIN"}
                  </span>
                </div>
                <div className="rounded-2xl bg-white/5 border border-white/10 p-4 mb-6">
                  <div className="flex items-center gap-3 mb-3">
                    <Shield size={18} className="text-violet-300" />
                    <p className="text-white font-semibold text-sm">{t("permissions")}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[t("dashboard"), t("products"), t("ventes"), t("stock"), t("reports"), t("settings")].map((perm) => (
                      <div key={perm} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                        <CheckCircle size={11} className="text-emerald-400" />
                        <span className="text-emerald-300 text-xs">{perm}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-3 mb-4">
                  <Lock size={18} className="text-gray-400" />
                  <p className="text-white font-semibold text-sm">{t("changePassword")}</p>
                </div>
                <div className="space-y-3">
                  {[{ val: newPassword, set: setNewPassword, ph: t("newPassword") }, { val: confirmPwd, set: setConfirmPwd, ph: t("confirmPassword") }].map(({ val, set, ph }) => (
                    <div key={ph} className="relative">
                      <input type={showPassword ? "text" : "password"} value={val} onChange={(e) => set(e.target.value)} placeholder={ph}
                        className="w-full h-12 rounded-2xl bg-white/5 border border-white/10 px-4 pr-12 text-white outline-none text-sm placeholder:text-gray-500" />
                      <button onClick={() => setShowPassword((p) => !p)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white">
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  ))}
                  <button onClick={handlePasswordChange} className="w-full h-12 rounded-2xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-bold text-sm hover:opacity-90 transition-opacity">
                    {t("changePassword")}
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* APPARENCE */}
          {activeTab === "apparence" && (
            <motion.div key="apparence"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="space-y-5"
            >
              <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-6">
                <h3 className="text-lg font-black text-white mb-2">{t("appearance")}</h3>
                <p className="text-gray-500 text-sm mb-5">{t("customizeInterface")}</p>
                <SettingRow icon={darkMode ? <Moon size={20} className="text-indigo-300" /> : <Sun size={20} className="text-amber-300" />} iconBg={darkMode ? "bg-indigo-500/20" : "bg-amber-500/20"} title={t("darkMode")} description={darkMode ? t("darkThemeActive") : t("lightThemeActive")}>
                  <Toggle value={darkMode} onChange={toggleDarkMode} />
                </SettingRow>
                <div className="mt-5 pt-5 border-t border-white/5">
                  <p className="text-gray-400 text-sm font-semibold mb-4">{t("themePreview")}</p>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: t("dark"), active: darkMode,  bg: "bg-[#081028]", border: "border-cyan-500/40" },
                      { label: t("light"),  active: !darkMode, bg: "bg-gray-100",  border: "border-gray-300" },
                    ].map((theme) => (
                      <div key={theme.label} onClick={theme.active ? undefined : toggleDarkMode}
                        className={`rounded-2xl border-2 p-4 cursor-pointer transition-all ${theme.active ? theme.border + " ring-2 ring-cyan-500/30" : "border-white/5 hover:border-white/20"}`}>
                        <div className={`${theme.bg} rounded-xl p-3 mb-2`}>
                          <div className="w-full h-2 rounded-full bg-cyan-500/40 mb-1.5" />
                          <div className="w-3/4 h-2 rounded-full bg-white/10" />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-white text-xs font-semibold">{theme.label}</span>
                          {theme.active && <CheckCircle size={14} className="text-cyan-400" />}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <SettingRow icon={<Monitor size={20} className="text-sky-300" />} iconBg="bg-sky-500/20" title={t("compactMode")} description={t("customizeInterface")}>
                  <Toggle value={compactMode} onChange={() => setCompactMode((p) => !p)} />
                </SettingRow>
              </div>
              <button onClick={handleSave} className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
                <Save size={18} /> {t("saveSettings")}
              </button>
            </motion.div>
          )}

          {/* UTILISATEURS — ADMIN ONLY */}
          {activeTab === "utilisateurs" && isAdmin && (
            <motion.div key="utilisateurs"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="space-y-5"
            >
              <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-black text-white">{t("usersManagement")}</h3>
                    <p className="text-gray-500 text-sm mt-1">{t("manageAccess")}</p>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                    onClick={openAddUser}
                    className="h-10 px-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold flex items-center gap-2 text-sm"
                  >
                    <Plus size={16} /> {t("add")}
                  </motion.button>
                </div>

                {/* Users list */}
                <div className="space-y-3">
                  {users.map((u, i) => {
                    const role = roleConfig[u.role] ?? roleConfig["CAISSIER"];
                    return (
                      <motion.div
                        key={u.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors"
                      >
                        <div className="relative flex-shrink-0">
                          <img src={u.avatar} alt={u.nom} className="w-12 h-12 rounded-2xl object-cover border border-white/10" />
                          <div className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-[#081028] ${u.statut === "ACTIF" ? "bg-green-400" : "bg-gray-500"}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-bold text-sm">{u.prenom} {u.nom}</p>
                          <p className="text-gray-500 text-xs truncate">{u.email}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${role.color} flex-shrink-0`}>
                          {role.label}
                        </span>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button onClick={() => openEditUser(u)} className="w-8 h-8 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 flex items-center justify-center transition-colors border border-cyan-500/20">
                            <Pencil size={13} className="text-cyan-400" />
                          </button>
                          <button onClick={() => handleDeleteUser(u.id)} className="w-8 h-8 rounded-xl bg-red-500/10 hover:bg-red-500/20 flex items-center justify-center transition-colors border border-red-500/20">
                            <Trash2 size={13} className="text-red-400" />
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* USER MODAL */}
      <AnimatePresence>
        {showUserModal && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.85 }}
              className="w-full max-w-2xl rounded-3xl bg-[#081028] border border-white/10 p-8 max-h-[90vh] overflow-auto"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-black text-white">
                  {editingUser ? t("editUser") : t("newUser")}
                </h2>
                <button onClick={() => setShowUserModal(false)} className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:text-white">
                  <X size={20} />
                </button>
              </div>

              {/* AVATAR */}
              <div className="flex justify-center mb-6">
                <div className="relative">
                  <div className="w-24 h-24 rounded-3xl overflow-hidden border-2 border-white/10 bg-white/5">
                    {avatarPreview ? (
                      <img src={avatarPreview} alt="avatar" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-500">
                        <Users size={32} />
                      </div>
                    )}
                  </div>
                  <label className="absolute -bottom-2 -right-2 w-9 h-9 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center cursor-pointer shadow-lg">
                    <Camera size={15} className="text-white" />
                    <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: t("name"), key: "nom", placeholder: "Benali" },
                  { label: t("firstName"), key: "prenom", placeholder: "Ahmed" },
                  { label: t("email"), key: "email", placeholder: "email@sellora.com" },
                  { label: t("phone"), key: "telephone", placeholder: "+212 6XX XXX XXX" },
                  { label: t("password"), key: "motDePasse", placeholder: "••••••••" },
                ].map(({ label, key, placeholder }) => (
                  <div key={key} className={key === "email" || key === "motDePasse" ? "col-span-2" : ""}>
                    <label className="text-gray-300 text-sm block mb-2 font-semibold">{label}</label>
                    <input
                      type={key === "motDePasse" ? "password" : "text"}
                      value={userForm[key as keyof typeof userForm] as string}
                      onChange={(e) => setUserForm({ ...userForm, [key]: e.target.value })}
                      placeholder={placeholder}
                      className="w-full h-12 rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 text-white outline-none text-sm"
                    />
                  </div>
                ))}

                <div>
                  <label className="text-gray-300 text-sm block mb-2 font-semibold">{t("userRole")}</label>
                  <select value={userForm.role} onChange={(e) => setUserForm({ ...userForm, role: e.target.value as UserRole })}
                    className="w-full h-12 rounded-2xl bg-[#0f1e3d] border border-white/10 px-4 text-white outline-none text-sm">
                    <option value="ADMIN" className="bg-[#0f1e3d]">{t("roleAdmin")}</option>
                    <option value="MANAGER" className="bg-[#0f1e3d]">{t("roleManager")}</option>
                    <option value="CAISSIER" className="bg-[#0f1e3d]">{t("roleCaissier")}</option>
                    <option value="STOCK_MANAGER" className="bg-[#0f1e3d]">{t("stockManager")}</option>
                  </select>
                </div>

                <div>
                  <label className="text-gray-300 text-sm block mb-2 font-semibold">{t("status")}</label>
                  <div className="flex gap-2 h-12">
                    {(["ACTIF", "INACTIF"] as const).map((s) => (
                      <button key={s} onClick={() => setUserForm({ ...userForm, statut: s })}
                        className={`flex-1 rounded-2xl text-xs font-bold border transition-all ${
                          userForm.statut === s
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

              <button onClick={handleSubmitUser} className="w-full mt-6 h-14 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold hover:opacity-90 transition-opacity">
                {editingUser ? t("edit") : t("userAdded")}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Settings;