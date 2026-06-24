import { createContext, useContext, useState } from "react";
import { loginApi, logoutApi } from "../api/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [access, setAccess]   = useState(() => localStorage.getItem("access")  ?? "");
  const [refresh, setRefresh] = useState(() => localStorage.getItem("refresh") ?? "");

  const login = async (credentials) => {
    const tokens = await loginApi(credentials);         // throws on error
    localStorage.setItem("access",  tokens.access);
    localStorage.setItem("refresh", tokens.refresh);
    setAccess(tokens.access);
    setRefresh(tokens.refresh);
  };

  const logout = async () => {
    await logoutApi({ access, refresh });
    setAccess("");
    setRefresh("");
  };

  return (
    <AuthContext.Provider value={{ access, refresh, login, logout, isLoggedIn: !!access }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);