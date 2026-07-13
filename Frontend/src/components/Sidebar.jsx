import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ isOpen, onClose }) {
  const { isAdmin, isAuthenticated, canManageProducts } = useAuth();

  const linkClass = ({ isActive }) =>
    `block px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
      isActive
        ? 'bg-gradient-to-r from-[#0A6E53] via-[#14997A] to-[#04332D] text-white shadow-md shadow-[#0A6E53]/20'
        : 'text-gray-600 hover:bg-[#F0F3F1] hover:text-[#0A6E53]'
    }`;

  const navContent = (
    <nav className="space-y-1">
      <NavLink to="/products" className={linkClass} onClick={onClose}>
        Productos
      </NavLink>

      {canManageProducts && (
        <NavLink to="/categories" className={linkClass} onClick={onClose}>
          Categorias
        </NavLink>
      )}

      {canManageProducts && (
        <NavLink to="/products/new" className={linkClass} onClick={onClose}>
          Nuevo Producto
        </NavLink>
      )}

      {isAuthenticated && (
        <NavLink to="/orders" className={linkClass} onClick={onClose}>
          Ordenes
        </NavLink>
      )}

      {isAdmin && (
        <NavLink to="/dashboard" className={linkClass} onClick={onClose}>
          Dashboard
        </NavLink>
      )}

      {isAdmin && (
        <NavLink to="/users" className={linkClass} onClick={onClose}>
          Usuarios
        </NavLink>
      )}
    </nav>
  );

  return (
    <>
      <aside className="w-56 bg-white border-r border-[#E0E8E2] min-h-[calc(100vh-53px)] p-4 hidden md:block shrink-0">
        {navContent}
      </aside>

      {isOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
          <aside className="relative w-64 bg-white h-full shadow-2xl p-4 animate-slide-in">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-bold text-gray-800">Menu</span>
              <button
                onClick={onClose}
                className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
