import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../api/endpoints';
import { ROLES } from '../utils/constants';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  }, [user]);

  const login = async (email, password) => {
    const { data } = await authAPI.login({ email, password });
    const userData = data.data || data;
    setUser(userData);
    return userData;
  };

  const registerClient = async (formData) => {
    const { data } = await authAPI.registerClient(formData);
    return data;
  };

  const registerOperator = async (formData) => {
    const { data } = await authAPI.registerOperator(formData);
    return data;
  };

  const logout = () => {
    setUser(null);
    navigate('/login');
  };

  const isAdmin = user?.role === ROLES.ADMIN;
  const isOperador = user?.role === ROLES.OPERADOR;
  const isCliente = user?.role === ROLES.CLIENTE;
  const canManageProducts = isAdmin || isOperador;
  const canManageOrders = isAdmin || isOperador;
  const canCreateOrders = isAdmin || isOperador || isCliente;

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        registerClient,
        registerOperator,
        isAdmin,
        isOperador,
        isCliente,
        canManageProducts,
        canManageOrders,
        canCreateOrders,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
