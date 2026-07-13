import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ordersAPI } from '../../api/endpoints';
import OrderTable from './components/OrderTable';
import LoadingSpinner from '../../components/LoadingSpinner';
import { GRADIENT_TEXT, GRADIENT_BG, INPUT_CLASS } from '../../theme';

export default function Orders() {
  const { user, canManageOrders, isCliente } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dniSearch, setDniSearch] = useState('');

  useEffect(() => {
    if (isCliente && user?.dni) {
      fetchOrdersByDni(user.dni);
    } else if (canManageOrders) {
      fetchAllOrders();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchAllOrders = async () => {
    setLoading(true);
    try {
      const { data } = await ordersAPI.getAll();
      setOrders(data.data || data);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrdersByDni = async (dni) => {
    setLoading(true);
    try {
      const { data } = await ordersAPI.getByDni(dni);
      setOrders(data.data || data);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (dniSearch.trim()) {
      fetchOrdersByDni(dniSearch.trim());
    } else if (canManageOrders) {
      fetchAllOrders();
    }
  };

  if (loading) return <LoadingSpinner text="Cargando ordenes..." />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h1 className={`text-2xl font-bold ${GRADIENT_TEXT}`}>Ordenes</h1>
        {canManageOrders && (
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              placeholder="Buscar por DNI..."
              value={dniSearch}
              onChange={(e) => setDniSearch(e.target.value)}
              className={`${INPUT_CLASS} w-full sm:w-48`}
            />
            <button
              type="submit"
              className={`${GRADIENT_BG} text-white px-4 py-2 rounded-full font-medium hover:shadow-lg hover:shadow-[#0A6E53]/30 text-sm transition-all`}
            >
              Buscar
            </button>
          </form>
        )}
      </div>
      <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
        <OrderTable orders={orders} role={user?.role} />
      </div>
    </div>
  );
}
