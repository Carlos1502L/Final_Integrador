import { useFetch } from '../../hooks/useFetch';
import { usersAPI } from '../../api/endpoints';
import { ROLES } from '../../utils/constants';
import LoadingSpinner from '../../components/LoadingSpinner';
import { GRADIENT_TEXT, GRADIENT_BG, COLORS } from '../../theme';

export default function Users() {
  const { data: users, setData: setUsers, loading } = useFetch(usersAPI.getAll);

  const handleRoleChange = async (userId, newRole) => {
    try {
      await usersAPI.updateRole(userId, newRole);
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));
    } catch {
      alert('Error al cambiar el rol');
    }
  };

  if (loading) return <LoadingSpinner text="Cargando usuarios..." />;

  return (
    <div>
      <h1 className={`text-2xl font-bold ${GRADIENT_TEXT} mb-6`}>Gestion de Usuarios</h1>

      <div className="hidden md:block bg-white rounded-3xl shadow-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className={`${GRADIENT_BG} text-white text-xs uppercase tracking-wider`}>
              <tr>
                <th className="px-6 py-3">Nombre</th>
                <th className="px-6 py-3">Email</th>
                <th className="px-6 py-3">DNI</th>
                <th className="px-6 py-3">Rol</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-3 font-medium text-gray-800">{u.name}</td>
                  <td className="px-6 py-3 text-gray-600">{u.email}</td>
                  <td className="px-6 py-3 text-gray-600">{u.dni}</td>
                  <td className="px-6 py-3">
                    <select value={u.role} onChange={(e) => handleRoleChange(u.id, e.target.value)} className="px-3 py-1.5 border border-gray-200 rounded-full text-xs font-medium bg-white focus:border-[#0A6E53] outline-none cursor-pointer transition-colors">
                      {Object.values(ROLES).map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {users.length === 0 && <p className="text-center text-gray-400 py-8">No hay usuarios registrados</p>}
      </div>

      <div className="md:hidden space-y-3">
        {users.map((u) => (
          <div key={u.id} className="bg-white rounded-2xl shadow-lg p-4 space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-medium text-gray-800">{u.name}</p>
                <p className="text-xs text-gray-500">{u.email}</p>
              </div>
              <select value={u.role} onChange={(e) => handleRoleChange(u.id, e.target.value)} className="px-3 py-1.5 border border-gray-200 rounded-full text-xs font-medium bg-white focus:border-[#0A6E53] outline-none cursor-pointer transition-colors">
                {Object.values(ROLES).map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <p className="text-xs text-gray-400">DNI: {u.dni}</p>
          </div>
        ))}
        {users.length === 0 && <p className="text-center text-gray-400 py-8">No hay usuarios registrados</p>}
      </div>
    </div>
  );
}
