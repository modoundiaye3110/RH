import React, { createContext, useContext, useState, useEffect, type ReactNode, useCallback } from "react";
import axiosInstance from "@/services/axiosInstance";
import { login as apiLogin } from "@/services/authService";
import { getNonLus } from "@/services/messageService";

export interface User {
  id: number;
  email: string;
  nom?: string;
  prenom?: string;
  role: string; // normalisé : "ADMIN", "RH", "MANAGER", "EMPLOYE"
  roleLibelle?: string; // champ optionnel du backend
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  unreadCount: number;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
  refreshUnreadCount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  // Récupération du profil utilisateur après connexion
  const fetchUserProfile = useCallback(async (storedToken: string) => {
    try {
      const response = await axiosInstance.get("/utilisateurs/me");
      const userData = response.data;
      setUser({
        ...userData,
        role: userData.roleLibelle || userData.role,
      });
      // Charger le compteur non lus une fois le user dispo
      await refreshUnreadCount();
    } catch (error) {
      console.error("Erreur chargement profil:", error);
      localStorage.removeItem("rh_token");
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Chargement initial du token et du profil
  useEffect(() => {
    const storedToken = localStorage.getItem("rh_token");
    if (storedToken) {
      setToken(storedToken);
      fetchUserProfile(storedToken);
    } else {
      setLoading(false);
    }
  }, [fetchUserProfile]);

  // Récupération du nombre de messages non lus
  const refreshUnreadCount = useCallback(async () => {
    if (user) {
      try {
        const count = await getNonLus();
        setUnreadCount(count);
      } catch (error) {
        console.error("Erreur récupération non lus:", error);
      }
    }
  }, [user]);

  // Rafraîchissement périodique du compteur non lus (toutes les 30s)
  useEffect(() => {
    if (user) {
      refreshUnreadCount();
      const interval = setInterval(refreshUnreadCount, 30000);
      return () => clearInterval(interval);
    }
  }, [user, refreshUnreadCount]);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const data = await apiLogin({ email, password });
      if (data.token) {
        localStorage.setItem("rh_token", data.token);
        setToken(data.token);
        await fetchUserProfile(data.token);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Login error:", error);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setUnreadCount(0);
    localStorage.removeItem("rh_token");
  };

  const updateUser = (data: Partial<User>) => {
    if (user) setUser({ ...user, ...data });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        unreadCount,
        login,
        logout,
        updateUser,
        refreshUnreadCount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};