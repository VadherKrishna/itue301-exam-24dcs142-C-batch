import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const saved = JSON.parse(localStorage.getItem('auth') || 'null');
  const [user, setUser] = useState(saved?.user || null);
  const [token, setToken] = useState(saved?.token || null);
  const [role, setRole] = useState(saved?.role || null);

  const login = (userData, jwt) => {
    setUser(userData);
    setToken(jwt);
    setRole(userData.role);
    localStorage.setItem('auth', JSON.stringify({ user: userData, token: jwt, role: userData.role }));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem('auth');
  };

  return (
    <AuthContext.Provider value={{ user, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);