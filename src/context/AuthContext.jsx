// Authentication state is shared across the app by React Context.
// Login reads the stored user, and logout removes both the saved account and in-memory session.
import { createContext, useContext, useEffect, useState } from "react";
import { login as apiLogin } from "../services/api";
import { setAccessToken } from "../services/apiClient";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

function getSavedUser() {
  const savedUser = localStorage.getItem("dental_user");
  if (!localStorage.getItem("dental_token") || !savedUser) {
    localStorage.removeItem("dental_user");
    return null;
  }

  try {
    return JSON.parse(savedUser);
  } catch {
    localStorage.removeItem("dental_user");
    setAccessToken(null);
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getSavedUser);

  useEffect(() => {
    const handleUnauthorized = () => setUser(null);
    window.addEventListener("dental:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("dental:unauthorized", handleUnauthorized);
  }, []);

  const login = async (email, password) => {
    const u = await apiLogin(email, password);
    localStorage.setItem("dental_user", JSON.stringify(u));
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem("dental_user");
    setAccessToken(null);
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}
