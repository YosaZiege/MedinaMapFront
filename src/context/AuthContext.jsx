import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { setAccessToken } from "../api/client";
import * as api from "../api/services";

const AuthContext = createContext(null);

function loadStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("mm_user")) || null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadStoredUser);

  const persistUser = useCallback((nextUser) => {
    setUser(nextUser);
    if (nextUser) localStorage.setItem("mm_user", JSON.stringify(nextUser));
    else localStorage.removeItem("mm_user");
  }, []);

  const login = useCallback(
    async (userName, password) => {
      const tokens = await api.login(userName, password);
      setAccessToken(tokens.accessToken);
      // Keep the client id captured at registration time if it's the same account;
      // the client-profile endpoints are admin-only so we can't look it up here.
      const stored = loadStoredUser();
      const clientId = stored && stored.userName === userName ? stored.clientId : null;
      persistUser({ userName, role: tokens.Role, clientId });
    },
    [persistUser]
  );

  const register = useCallback(
    async (client) => {
      const saved = await api.registerClient({ ...client, role: "CLIENT" });
      const tokens = await api.login(client.userName, client.password);
      setAccessToken(tokens.accessToken);
      persistUser({ userName: client.userName, role: tokens.Role, clientId: saved.id });
    },
    [persistUser]
  );

  const logout = useCallback(() => {
    setAccessToken(null);
    persistUser(null);
  }, [persistUser]);

  const value = useMemo(
    () => ({ user, login, register, logout, setUser: persistUser }),
    [user, login, register, logout, persistUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
