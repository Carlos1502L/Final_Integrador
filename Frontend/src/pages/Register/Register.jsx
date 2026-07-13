import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useForm } from '../../hooks/useForm';
import { GRADIENT_BG, GRADIENT_BG_BR } from '../../theme';

export default function Register() {
  const { registerClient } = useAuth();
  const navigate = useNavigate();
  const { form, handleChange, error, saving, submit } = useForm({ email: '', password: '', dni: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await submit(() => registerClient(form));
      navigate('/login');
    } catch {
    }
  };

  return (
    <div className="min-h-[calc(100vh-53px)] flex items-center justify-center p-4">
      <div className="w-full max-w-[900px] bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row">
        <div className={`relative w-full md:w-1/2 min-h-[280px] md:min-h-[560px] ${GRADIENT_BG_BR} flex flex-col justify-center items-center p-8 md:p-10 text-white`}>
          <div className="text-center my-auto py-8">
            <h1 className="text-3xl md:text-4xl font-extrabold leading-tight mb-3">Bienvenido al sistema de inventario</h1>
            <p className="text-sm md:text-base text-white/70 font-light">Registrate para acceder al sistema</p>
          </div>
          <div className="absolute top-[-60px] right-[-60px] w-40 h-40 bg-white/5 rounded-full" />
          <div className="absolute bottom-[-40px] left-[-40px] w-32 h-32 bg-white/5 rounded-full" />
        </div>
        <div className="w-full md:w-1/2 flex items-center justify-center p-6 md:p-12">
          <div className="w-full max-w-sm">
            <h2 className="text-2xl font-bold text-gray-800 mb-8 text-center">Registro</h2>
            {error && <div className="bg-red-50 text-red-600 text-sm px-4 py-2.5 rounded-xl mb-6 text-center">{error}</div>}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="relative">
                <div className="flex items-center gap-3 border-b border-gray-300 focus-within:border-[#0A6E53] transition-colors">
                  <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Zm6-10.125a1.875 1.875 0 1 1-3.75 0 1.875 1.875 0 0 1 3.75 0Zm1.294 6.336a6.721 6.721 0 0 1-3.17.789 6.721 6.721 0 0 1-3.168-.789 3.376 3.376 0 0 1 6.338 0Z" />
                  </svg>
                  <input type="text" name="dni" required pattern="\d{8}" maxLength={8} value={form.dni} onChange={handleChange} className="w-full py-3 bg-transparent text-gray-800 text-sm placeholder-gray-400 outline-none" placeholder="Ingrese su DNI" />
                </div>
              </div>
              <div className="relative">
                <div className="flex items-center gap-3 border-b border-gray-300 focus-within:border-[#0A6E53] transition-colors">
                  <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
                  </svg>
                  <input type="email" name="email" required value={form.email} onChange={handleChange} className="w-full py-3 bg-transparent text-gray-800 text-sm placeholder-gray-400 outline-none" placeholder="Ingrese su correo" />
                </div>
              </div>
              <div className="relative">
                <div className="flex items-center gap-3 border-b border-gray-300 focus-within:border-[#0A6E53] transition-colors">
                  <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                  </svg>
                  <input type="password" name="password" required minLength={6} value={form.password} onChange={handleChange} className="w-full py-3 bg-transparent text-gray-800 text-sm placeholder-gray-400 outline-none" placeholder="Ingrese su contrasena" />
                </div>
              </div>
              <button type="submit" disabled={saving} className={`w-full py-3 mt-4 ${GRADIENT_BG} text-white text-sm font-semibold rounded-full shadow-lg shadow-[#0A6E53]/30 hover:shadow-[#0A6E53]/40 hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all`}>
                {saving ? 'Registrando...' : 'REGISTRARSE'}
              </button>
            </form>
            <p className="text-center text-xs text-gray-400 mt-6">
              Ya tienes cuenta? <Link to="/login" className="text-[#0A6E53] hover:text-[#0A6E53] font-medium">Iniciar sesion</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
