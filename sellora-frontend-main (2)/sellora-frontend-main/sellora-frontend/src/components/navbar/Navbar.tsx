import { Bell, Search, Moon, Sun, Languages } from "lucide-react";
import { activityApi } from "../../services/api";
import type { ActivityLog } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useSettings } from "../../context/SettingsContext";
import { useTranslation } from "../../i18n";
import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { LogOut, ShieldCheck, User, Settings, Activity } from "lucide-react";

const Navbar = () => {
  const { user, logout } = useAuth();
  const { darkMode, notifications, language, toggleDarkMode, setLanguage } = useSettings();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile,       setShowProfile]       = useState(false);
  const [activities,        setActivities]        = useState<ActivityLog[]>([]);
  const [unreadCount,       setUnreadCount]       = useState(0);
  const [lastSeen,          setLastSeen]          = useState<string>(
    () => localStorage.getItem("notif_last_seen") ?? new Date(0).toISOString()
  );

  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef   = useRef<HTMLDivElement>(null);

  const fetchActivities = useCallback(async () => {
    try {
      const data = await activityApi.getAll();
      setActivities(data.slice(0, 10));
      const lastSeenDate = localStorage.getItem("notif_last_seen") ?? new Date(0).toISOString();
      const unread = data.filter(a => new Date(a.createdAt) > new Date(lastSeenDate)).length;
      setUnreadCount(unread);
    } catch {}
  }, []);

  useEffect(() => {
    fetchActivities();
    const interval = setInterval(fetchActivities, 30000);
    return () => clearInterval(interval);
  }, [fetchActivities]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setShowProfile(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotifications(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const initials = user?.name
    ?.split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "AD";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="h-[90px] border-b border-white/10 bg-[#0B1739] px-8 flex items-center justify-between">

      {/* SEARCH */}
      <div className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl px-4 py-3 w-[400px]">
        <Search size={20} className="text-gray-400" />
        <input
          type="text"
          placeholder={t("search")}
          className="bg-transparent outline-none text-white w-full placeholder:text-gray-500"
        />
      </div>

      <div className="flex items-center gap-3">

        {/* LANGUAGE */}
        <button
          onClick={() => setLanguage(language === "FR" ? "AR" : "FR")}
          className="w-11 h-11 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-blue-500 transition-all"
        >
          <Languages size={18} />
        </button>

        {/* DARK MODE */}
        <button
          onClick={toggleDarkMode}
          className="w-11 h-11 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-blue-500 transition-all"
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* NOTIFICATIONS */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              if (!showNotifications) {
                const now = new Date().toISOString();
                setLastSeen(now);
                setUnreadCount(0);
                localStorage.setItem("notif_last_seen", now);
              }
            }}
            className="w-11 h-11 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-blue-500 transition-all relative"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                <span className="text-white text-[10px] font-black">{unreadCount > 9 ? "9+" : unreadCount}</span>
              </div>
            )}
          </button>

          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -8 }}
                transition={{ duration: 0.18 }}
                className="absolute right-0 top-14 w-96 rounded-3xl bg-[#081028] border border-white/20 shadow-2xl z-50 overflow-hidden"
                style={{ boxShadow: "0 25px 50px rgba(0,0,0,0.8)" }}
              >
                <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
                  <h3 className="text-white font-bold text-lg">Notifications</h3>
                  <span className="text-gray-500 text-xs">{activities.length} activites</span>
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-white/5">
                  {activities.length === 0 ? (
                    <div className="py-10 text-center text-gray-500 text-sm">Aucune activite</div>
                  ) : activities.map((a) => (
                    <div key={a.id} className="flex items-start gap-3 px-5 py-3 hover:bg-white/5 transition-colors">
                      <div className="w-8 h-8 rounded-xl bg-cyan-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Activity size={14} className="text-cyan-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium truncate">{a.action}</p>
                        <p className="text-gray-500 text-xs mt-0.5">{a.userName}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* PROFILE */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setShowProfile(!showProfile)}
            className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-violet-500 flex items-center justify-center text-white text-xs font-bold">
              {initials}
            </div>
            <div className="text-left">
              <p className="text-white text-sm font-semibold leading-tight">{user?.name}</p>
              <p className="text-gray-400 text-xs leading-tight">{user?.role}</p>
            </div>
          </button>

          <AnimatePresence>
            {showProfile && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -8 }}
                transition={{ duration: 0.18 }}
                className="absolute right-0 top-14 w-72 bg-[#0f172a] border border-white/20 rounded-2xl overflow-hidden z-50"
                style={{ boxShadow: "0 25px 50px rgba(0,0,0,0.8)" }}
              >
                {/* Profile Header */}
                <div className="p-5 border-b border-white/10 flex items-center gap-3"
                  style={{ background: "linear-gradient(135deg, rgba(6,182,212,0.15), rgba(139,92,246,0.15))" }}
                >
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-500 to-violet-500 flex items-center justify-center text-white text-lg font-black border-2 border-white/20">
                      {initials}
                    </div>
                    <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#0f172a]" />
                  </div>
                  <div>
                    <p className="text-white font-bold text-sm">{user?.name}</p>
                    <p className="text-slate-400 text-xs mb-1.5">{user?.email}</p>
                    <span className="inline-flex items-center gap-1 bg-cyan-500/20 border border-cyan-500/30 rounded-md px-2 py-0.5 text-cyan-300 text-[11px] font-semibold">
                      <ShieldCheck size={10} /> {user?.role}
                    </span>
                  </div>
                </div>

                {/* Menu Items */}
                <div className="p-2 bg-[#0f172a]">
                  <button
                    onClick={() => { setShowProfile(false); navigate("/profile"); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/8 transition-colors text-sm"
                  >
                    <User size={15} className="text-cyan-400" />
                    Mon profil
                  </button>

                  <button
                    onClick={() => { setShowProfile(false); navigate("/settings"); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/8 transition-colors text-sm"
                  >
                    <Settings size={15} className="text-violet-400" />
                    Paramètres
                  </button>

                  <button
                    onClick={() => { setShowProfile(false); navigate("/activity"); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/8 transition-colors text-sm"
                  >
                    <Activity size={15} className="text-emerald-400" />
                    Activité récente
                  </button>

                  <div className="my-1.5 border-t border-white/10" />

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors text-sm font-medium"
                  >
                    <LogOut size={15} />
                    Déconnexion
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
};

export default Navbar;