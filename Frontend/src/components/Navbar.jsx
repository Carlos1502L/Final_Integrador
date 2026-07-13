import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ onMenuClick }) {
  const { user, logout, isAuthenticated } = useAuth();

  return (
    <nav className="bg-gradient-to-r from-[#0A6E53] via-[#14997A] to-[#04332D] px-4 md:px-6 py-3 flex items-center justify-between sticky top-0 z-50 shadow-lg shadow-[#0A6E53]/20">
      <div className="flex items-center gap-3">
        {isAuthenticated && (
          <button
            onClick={onMenuClick}
            className="md:hidden text-white p-1 -ml-1 hover:bg-white/10 rounded-lg transition-colors"
            aria-label="Abrir menu"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
          </button>
        )}
        <Link to="/" className="text-lg md:text-xl font-bold text-white tracking-wide">
          StockLink
        </Link>
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        {isAuthenticated ? (
          <>
            <span className="text-[10px] md:text-xs bg-white/20 text-white px-2 md:px-3 py-1 rounded-full font-semibold backdrop-blur-sm border border-white/20">
              {user.role}
            </span>
            <span className="hidden sm:inline text-sm text-white/90 font-medium">{user.name || user.email}</span>
            <button
              onClick={logout}
              className="text-sm text-white/80 hover:text-white font-semibold bg-white/10 hover:bg-white/20 px-2 md:px-3 py-1.5 rounded-full transition-all border border-white/20"
            >
              <span className="hidden sm:inline">Salir</span>
              <svg className="w-4 h-4 sm:hidden" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
              </svg>
            </button>
          </>
        ) : (
          <Link
            to="/login"
            className="bg-white text-[#0A6E53] px-4 py-2 rounded-full text-sm font-semibold hover:bg-white/90 transition-all shadow-md"
          >
            Iniciar sesion
          </Link>
        )}
      </div>
    </nav>
  );
}
