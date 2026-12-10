// Authentication state is shared across the app by React Context.
// Login reads the stored user, and logout removes both the saved account and in-memory session.
import { createContext, useContext, useState } from "react";
import { login as apiLogin } from "../services/api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("dental_user") || "null"));

  const login = async (email, password) => {
    const u = await apiLogin(email, password);
    localStorage.setItem("dental_user", JSON.stringify(u));
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem("dental_user");
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}
