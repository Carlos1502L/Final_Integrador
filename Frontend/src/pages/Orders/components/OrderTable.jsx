import { Link } from 'react-router-dom';
import StatusBadge from '../../../components/StatusBadge';
import { GRADIENT_TEXT, GRADIENT_BG } from '../../../theme';

export default function OrderTable({ orders, role }) {
  if (!orders?.length) {
    return <p className="text-gray-500 text-center py-8">No hay ordenes para mostrar.</p>;
  }

  const isCliente = role === 'CLIENTE';

  return (
    <div>
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E0E8E2] text-left">
              <th className={`py-3 px-4 font-semibold ${GRADIENT_TEXT}`}># Orden</th>
              {isCliente ? (
                <>
                  <th className={`py-3 px-4 font-semibold ${GRADIENT_TEXT}`}>Producto(s)</th>
                  <th className={`py-3 px-4 font-semibold ${GRADIENT_TEXT}`}>Cantidad</th>
                </>
              ) : (
                <>
                  <th className={`py-3 px-4 font-semibold ${GRADIENT_TEXT}`}>Cliente</th>
                  <th className={`py-3 px-4 font-semibold ${GRADIENT_TEXT}`}>DNI</th>
                </>
              )}
              <th className={`py-3 px-4 font-semibold ${GRADIENT_TEXT}`}>Total</th>
              <th className={`py-3 px-4 font-semibold ${GRADIENT_TEXT}`}>Estado</th>
              <th className={`py-3 px-4 font-semibold ${GRADIENT_TEXT}`}>Fecha</th>
              <th className={`py-3 px-4 font-semibold ${GRADIENT_TEXT}`}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const totalQty = order.items?.reduce((sum, i) => sum + i.quantity, 0) || 0;
              const productNames = order.items?.map((i) => i.productName).join(', ') || '—';

              return (
                <tr key={order.id} className="border-b border-[#F0F3F1] hover:bg-[#F0F3F1]/50 transition-colors">
                  <td className="py-3 px-4 font-mono text-xs">{order.orderNumber}</td>
                  {isCliente ? (
                    <>
                      <td className="py-3 px-4 max-w-[200px] truncate" title={productNames}>{productNames}</td>
                      <td className="py-3 px-4">{totalQty}</td>
                    </>
                  ) : (
                    <>
                      <td className="py-3 px-4">{order.userName || order.userEmail}</td>
                      <td className="py-3 px-4">{order.userDni}</td>
                    </>
                  )}
                  <td className="py-3 px-4 font-semibold">S/ {Number(order.total).toFixed(2)}</td>
                  <td className="py-3 px-4"><StatusBadge status={order.status} /></td>
                  <td className="py-3 px-4 text-gray-500">
                    {new Date(order.createdAt).toLocaleDateString('es-PE')}
                  </td>
                  <td className="py-3 px-4">
                    <Link
                      to={`/orders/${order.orderNumber}`}
                      className={`${GRADIENT_BG} text-white px-3 py-1 rounded-full font-medium text-xs hover:shadow-lg hover:shadow-[#0A6E53]/30 transition-all`}
                    >
                      Ver detalle
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="md:hidden p-3 space-y-3">
        {orders.map((order) => {
          const totalQty = order.items?.reduce((sum, i) => sum + i.quantity, 0) || 0;
          const productNames = order.items?.map((i) => i.productName).join(', ') || '—';

          return (
            <div key={order.id} className="bg-gray-50 rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-gray-500">#{order.orderNumber}</span>
                <StatusBadge status={order.status} />
              </div>
              {isCliente ? (
                <>
                  <p className="text-sm text-gray-700 truncate" title={productNames}>{productNames}</p>
                  <p className="text-xs text-gray-500">Cant: {totalQty}</p>
                </>
              ) : (
                <>
                  <p className="text-sm text-gray-700">{order.userName || order.userEmail}</p>
                  <p className="text-xs text-gray-500">DNI: {order.userDni}</p>
                </>
              )}
              <div className="flex items-center justify-between pt-1">
                <span className="font-semibold text-sm">S/ {Number(order.total).toFixed(2)}</span>
                <span className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString('es-PE')}</span>
              </div>
              <Link
                to={`/orders/${order.orderNumber}`}
                className={`block text-center ${GRADIENT_BG} text-white px-3 py-2 rounded-full font-medium text-xs hover:shadow-lg hover:shadow-[#0A6E53]/30 transition-all`}
              >
                Ver detalle
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
