import { useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ordersAPI } from '../../api/endpoints';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import { ORDER_STATUS, STATUS_LABELS } from '../../utils/constants';
import { GRADIENT_TEXT, GRADIENT_BG } from '../../theme';
import { useFetch } from '../../hooks/useFetch';

export default function OrderDetail() {
  const { orderNumber } = useParams();
  const navigate = useNavigate();
  const { isOperador } = useAuth();
  const [updating, setUpdating] = useState(false);

  const fetchOrder = useCallback(() => ordersAPI.getByNumber(orderNumber), [orderNumber]);
  const { data: order, setData: setOrder, loading, error, setError } = useFetch(fetchOrder);

  const handleStatusUpdate = async (newStatus) => {
    setUpdating(true);
    setError('');
    try {
      await ordersAPI.updateStatus(order.id, newStatus);
      setOrder({ ...order, status: newStatus });
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cambiar estado');
    } finally {
      setUpdating(false);
    }
  };

  const getNextStatuses = (current) => {
    const transitions = {
      ORDEN_RECIBIDA: [ORDER_STATUS.EN_CAMINO, ORDER_STATUS.CANCELADO],
      EN_CAMINO: [ORDER_STATUS.RECIBIDO, ORDER_STATUS.CANCELADO],
      RECIBIDO: [],
      CANCELADO: [],
    };
    return transitions[current] || [];
  };

  if (loading) return <LoadingSpinner />;
  if (error && !order) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">{error}</p>
        <button onClick={() => navigate('/orders')} className={`${GRADIENT_BG} text-white px-4 py-2 rounded-full font-medium hover:shadow-lg hover:shadow-[#0A6E53]/30 transition-all text-sm`}>
          Volver a ordenes
        </button>
      </div>
    );
  }

  const nextStatuses = isOperador ? getNextStatuses(order.status) : [];

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h1 className={`text-2xl font-bold ${GRADIENT_TEXT}`}>Orden #{order.orderNumber}</h1>
        <button onClick={() => navigate('/orders')} className={`text-sm ${GRADIENT_BG} text-white px-4 py-1.5 rounded-full font-medium hover:shadow-lg hover:shadow-[#0A6E53]/30 transition-all self-start`}>Volver</button>
      </div>

      {error && <div className="bg-red-50 text-red-600 text-sm px-4 py-2.5 rounded-xl mb-4 text-center">{error}</div>}

      <div className="bg-white rounded-3xl shadow-2xl p-5 md:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><p className="text-sm text-gray-500">Estado</p><StatusBadge status={order.status} /></div>
          <div><p className="text-sm text-gray-500">Total</p><p className={`text-xl font-bold ${GRADIENT_TEXT}`}>S/ {Number(order.total).toFixed(2)}</p></div>
          <div><p className="text-sm text-gray-500">Cliente</p><p className="font-medium">{order.userName || order.userEmail}</p><p className="text-sm text-gray-500">DNI: {order.userDni}</p></div>
          <div><p className="text-sm text-gray-500">Fecha</p><p>{new Date(order.createdAt).toLocaleString('es-PE')}</p></div>
        </div>

        {order.notes && <div><p className="text-sm text-gray-500 mb-1">Notas</p><p className="text-gray-700">{order.notes}</p></div>}

        {order.shipping && (
          <div className="border-t border-[#E0E8E2] pt-4">
            <p className="text-sm text-gray-500 mb-1">Envio</p>
            <p>{order.shipping.address}</p>
            {order.shipping.recipientName && <p className="text-sm text-gray-500">Destinatario: {order.shipping.recipientName}</p>}
          </div>
        )}

        <div className="border-t border-[#E0E8E2] pt-4">
          <p className="text-sm font-medium text-gray-700 mb-3">Productos</p>
          <div className="space-y-2">
            {order.items?.map((item) => (
              <div key={item.id} className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
                <div><p className="font-medium">{item.productName}</p><p className="text-sm text-gray-500">{item.quantity} x S/ {Number(item.unitPrice).toFixed(2)}</p></div>
                <p className="font-semibold">S/ {Number(item.subtotal).toFixed(2)}</p>
              </div>
            ))}
          </div>
        </div>

        {nextStatuses.length > 0 && (
          <div className="border-t border-[#E0E8E2] pt-4">
            <p className="text-sm font-medium text-gray-700 mb-3">Cambiar estado</p>
            <div className="flex items-center gap-3">
              <select disabled={updating} onChange={(e) => handleStatusUpdate(e.target.value)} defaultValue="" className="px-4 py-2 border-b border-gray-300 focus:border-[#0A6E53] bg-transparent outline-none text-sm font-medium transition-colors cursor-pointer">
                <option value="" disabled>Seleccionar estado...</option>
                {nextStatuses.map((status) => <option key={status} value={status}>{STATUS_LABELS[status] || status}</option>)}
              </select>
              {updating && <span className="text-xs text-gray-500">Actualizando...</span>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
