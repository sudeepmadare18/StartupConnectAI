
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";
import api from "../services/api.js";

const AuthContext = createContext(null);


export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  // Clear the local authentication session.
  const logout = useCallback(() => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");

    setUser(null);
    setLoading(false);

    navigate("/login", { replace: true });
  }, [navigate]);

  // Validate the saved token with FastAPI.
  const verifySession = useCallback(async () => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const response = await api.get("/auth/me");
      const authenticatedUser = response.data;

      setUser(authenticatedUser);
      localStorage.setItem("user", JSON.stringify(authenticatedUser));
      setLoading(false);
    } catch (error) {
      console.error("Session verification failed:", error);

      // Preserve the token during a temporary network failure.
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    verifySession();
  }, [verifySession]);

  const login = (token, authenticatedUser) => {
    localStorage.setItem("access_token", token);
    localStorage.setItem("user", JSON.stringify(authenticatedUser));

    setUser(authenticatedUser);
    navigate("/dashboard", { replace: true });
  };

  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
  }, []);

  const value = {
    user,
    loading,
    updateUser,
    isAuthenticated: Boolean(user),
    login,
    logout,
    verifySession,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
