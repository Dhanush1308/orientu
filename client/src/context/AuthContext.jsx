import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('orientu_token'));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('orientu_user');
    return raw ? JSON.parse(raw) : null;
  });

  const login = (newToken, newUser) => {
    localStorage.setItem('orientu_token', newToken);
    localStorage.setItem('orientu_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const updateUser = (updatedUser) => {
    localStorage.setItem('orientu_user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  const logout = () => {
    localStorage.removeItem('orientu_token');
    localStorage.removeItem('orientu_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);