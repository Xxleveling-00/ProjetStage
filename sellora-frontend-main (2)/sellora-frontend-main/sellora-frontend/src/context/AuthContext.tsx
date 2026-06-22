import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import type { AuthUser } from "../types/auth.types";
import { authApi, getToken, setToken, clearToken } from "../services/api";

interface AuthContextType {
  user:    AuthUser | null;
  loading: boolean;
  login:   (email: string, password: string) => Promise<boolean>;
  logout:  () => void;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user,    setUser]    = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore session au démarrage
  useEffect(() => {
    const token = getToken();
    if (!token) { setLoading(false); return; }
    authApi.me()
      .then((data) => setUser({ id: data.id, name: data.name, email: data.email, role: data.role as AuthUser["role"], avatar: data.avatar }))
      .catch(() => clearToken())
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const data = await authApi.login(email, password);
      setToken(data.token);
      setUser({ id: data.id, name: data.name, email: data.email, role: data.role as AuthUser["role"], avatar: data.avatar });
      return true;
    } catch {
      return false;
    }
  };

  const logout = () => { clearToken(); setUser(null); };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
