import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useForm } from '../../hooks/useForm';
import { GRADIENT_BG, GRADIENT_BG_BR } from '../../theme';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { form, handleChange, error, saving, submit } = useForm({ email: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await submit(() => login(form.email, form.password));
      navigate('/products');
    } catch {
    }
  };

  return (
    <div className="min-h-[calc(100vh-53px)] flex items-center justify-center p-4">
      <div className="w-full max-w-[900px] bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row">
        <div className={`relative w-full md:w-1/2 min-h-[280px] md:min-h-[560px] ${GRADIENT_BG_BR} overflow-hidden`}>
          <img src="/logo.png" alt="Logo" className="w-full h-full absolute inset-0 object-contain p-6 drop-shadow-2xl" />
          <div className="absolute top-[-60px] right-[-60px] w-40 h-40 bg-white/5 rounded-full" />
          <div className="absolute bottom-[-40px] left-[-40px] w-32 h-32 bg-white/5 rounded-full" />
        </div>
        <div className="w-full md:w-1/2 flex items-center justify-center p-6 md:p-12">
          <div className="w-full max-w-sm">
            <h2 className="text-2xl font-bold text-gray-800 mb-8 text-center">Iniciar Sesion</h2>
            {error && <div className="bg-red-50 text-red-600 text-sm px-4 py-2.5 rounded-xl mb-6 text-center">{error}</div>}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="relative">
                <div className="flex items-center gap-3 border-b border-gray-300 focus-within:border-[#0A6E53] transition-colors">
                  <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                  </svg>
                  <input type="email" name="email" required value={form.email} onChange={handleChange} className="w-full py-3 bg-transparent text-gray-800 text-sm placeholder-gray-400 outline-none" placeholder="Ingrese su correo" />
                </div>
              </div>
              <div className="relative">
                <div className="flex items-center gap-3 border-b border-gray-300 focus-within:border-[#0A6E53] transition-colors">
                  <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                  </svg>
                  <input type="password" name="password" required value={form.password} onChange={handleChange} className="w-full py-3 bg-transparent text-gray-800 text-sm placeholder-gray-400 outline-none" placeholder="Ingrese su contrasena" />
                </div>
                <Link to="/register" className="absolute right-0 top-full mt-1 text-[11px] text-gray-400 hover:text-[#0A6E53] transition-colors">Olvidaste tu contrasena?</Link>
              </div>
              <button type="submit" disabled={saving} className={`w-full py-3 mt-4 ${GRADIENT_BG} text-white text-sm font-semibold rounded-full shadow-lg shadow-[#0A6E53]/30 hover:shadow-[#0A6E53]/40 hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all`}>
                {saving ? 'Ingresando...' : 'INICIAR SESION'}
              </button>
            </form>
            <p className="text-center text-xs text-gray-400 mt-6">
              No tienes cuenta? <Link to="/register" className="text-[#0A6E53] hover:text-[#0A6E53] font-medium">Registrate</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
