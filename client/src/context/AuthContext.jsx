import { createContext, useContext, useState } from 'react';
const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);
export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => { try { return JSON.parse(localStorage.getItem('medislot-session')) || {}; } catch { return {}; } });
  const login = (user, token) => { const next = { user, token, role: user.role }; localStorage.setItem('medislot-session', JSON.stringify(next)); setSession(next); };
  const logout = () => { localStorage.removeItem('medislot-session'); setSession({}); };
  return <AuthContext.Provider value={{ ...session, login, logout }}>{children}</AuthContext.Provider>;
}
