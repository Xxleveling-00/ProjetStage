import { motion } from "framer-motion";
import { Eye, EyeOff, Mail, Lock, Globe, Moon, Sun } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email,        setEmail]        = useState("");
  const [password,     setPassword]     = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [darkMode,     setDarkMode]     = useState(true);
  const [language,     setLanguage]     = useState<"fr" | "ar">("fr");
  const [loading,      setLoading]      = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      toast.error(language === "fr" ? "Remplissez tous les champs" : "املأ جميع الحقول");
      return;
    }
    setLoading(true);
    const success = await login(email, password);
    setLoading(false);
    if (success) {
      toast.success(language === "fr" ? "Connexion réussie ✓" : "تم تسجيل الدخول ✓");
      navigate("/");
    } else {
      toast.error(language === "fr" ? "Email ou mot de passe incorrect" : "البريد أو كلمة المرور خاطئة");
    }
  };

  return (
    <div className="relative w-full h-screen overflow-hidden">

      {/* BG VIDEO */}
      <video autoPlay muted loop playsInline className="absolute top-0 left-0 w-full h-full object-cover">
        <source src="/videos/bg-main.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-[2px]" />

      {/* TOP ACTIONS */}
      <div className="absolute top-5 right-5 z-50 flex items-center gap-3">
        <button onClick={() => setLanguage(language === "fr" ? "ar" : "fr")}
          className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-xl flex items-center justify-center text-white hover:scale-110 transition">
          <Globe size={20} />
        </button>
        <button onClick={() => setDarkMode(!darkMode)}
          className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-xl flex items-center justify-center text-white hover:scale-110 transition">
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>

      {/* LOGIN CARD */}
      <div className="relative z-40 flex items-center justify-center h-screen px-5">
        <motion.div
          initial={{ opacity: 0, y: 80, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1 }}
          className="relative overflow-hidden w-full max-w-md rounded-[35px] border border-cyan-400/20 shadow-[0_0_60px_rgba(59,130,246,0.25)]">
          <video autoPlay muted loop playsInline className="absolute inset-0 w-full h-full object-cover opacity-100 z-0">
            <source src="/videos/bg-main.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-[#050d1f]/75 z-10" />

          <div className="relative z-50 p-10">

            {/* LOGO */}
            <div className="flex flex-col items-center mb-8">
              <motion.div
                animate={{ boxShadow: ["0 0 20px rgba(59,130,246,0.4)", "0 0 40px rgba(6,182,212,0.8)", "0 0 20px rgba(99,102,241,0.4)"] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="w-28 h-28 rounded-full p-[3px] bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600">
                <div className="w-full h-full rounded-full bg-[#081028] flex items-center justify-center overflow-hidden">
                  <img src="/logo/logo.png" alt="Sellora" className="w-20 h-20 object-contain rounded-full" />
                </div>
              </motion.div>
              <h1 className="mt-5 text-5xl font-black bg-gradient-to-r from-cyan-300 via-blue-400 to-indigo-500 bg-clip-text text-transparent">
                Sellora
              </h1>
              <p className="text-gray-300 mt-3 text-center">
                {language === "fr" ? "Gestion de stock intelligente" : "إدارة ذكية للمخزون"}
              </p>
            </div>

            {/* EMAIL */}
            <div className="mb-5">
              <label className="text-sm text-gray-300 mb-2 block">Email</label>
              <div className="flex items-center bg-white/10 border border-white/20 rounded-2xl px-4 h-14">
                <Mail className="text-cyan-400 flex-shrink-0" size={20} />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                  placeholder="email@sellora.com"
                  className="bg-transparent outline-none w-full px-3 text-white placeholder:text-gray-400" />
              </div>
            </div>

            {/* PASSWORD */}
            <div className="mb-8">
              <label className="text-sm text-gray-300 mb-2 block">
                {language === "fr" ? "Mot de passe" : "كلمة المرور"}
              </label>
              <div className="flex items-center bg-white/10 border border-white/20 rounded-2xl px-4 h-14">
                <Lock className="text-cyan-400 flex-shrink-0" size={20} />
                <input type={showPassword ? "text" : "password"} value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                  placeholder="••••••••"
                  className="bg-transparent outline-none w-full px-3 text-white placeholder:text-gray-400" />
                <button onClick={() => setShowPassword(!showPassword)} className="text-gray-300 hover:text-white transition flex-shrink-0">
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* SUBMIT */}
            <motion.button onClick={handleLogin}
              whileHover={{ scale: loading ? 1 : 1.03 }}
              whileTap={{ scale: loading ? 1 : 0.96 }}
              disabled={loading}
              className="w-full h-14 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 text-white font-bold text-lg shadow-2xl disabled:opacity-70 flex items-center justify-center gap-2">
              {loading ? (
                <>
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white" />
                  {language === "fr" ? "Connexion..." : "جاري الدخول..."}
                </>
              ) : (
                language === "fr" ? "Connexion" : "تسجيل الدخول"
              )}
            </motion.button>

          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
