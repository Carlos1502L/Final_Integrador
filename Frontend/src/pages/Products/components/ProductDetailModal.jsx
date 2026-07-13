import { useAuth } from '../../../context/AuthContext';
import { Link } from 'react-router-dom';
import { GRADIENT_BG_BR, GRADIENT_BG, GRADIENT_TEXT, COLORS } from '../../../theme';

export default function ProductDetailModal({ product, onClose, onBuy }) {
  const { canManageProducts, isCliente } = useAuth();

  if (!product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-4xl p-4 md:p-5 flex flex-col md:flex-row gap-4 md:gap-6 min-h-[400px]">
        <div className="w-full md:w-[42%] shrink-0 rounded-2xl overflow-hidden">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-48 md:h-full object-cover"
            />
          ) : (
            <div className={`${GRADIENT_BG_BR} h-48 md:h-full min-h-[200px] md:min-h-[340px] flex items-center justify-center rounded-2xl`}>
              <span className="text-5xl md:text-7xl">📦</span>
            </div>
          )}
        </div>

        <div className="w-full md:w-[58%] flex flex-col py-2 md:pr-2">
          <div className="flex items-start justify-between gap-3 mb-5">
            <h2 className="text-2xl font-bold text-gray-900 leading-tight">{product.name}</h2>
            <button
              onClick={onClose}
              className="w-9 h-9 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors text-lg shrink-0"
            >
              ✕
            </button>
          </div>

          {(product.categories || []).length > 0 && (
            <div className="flex flex-wrap gap-1 mb-5 self-start">
              {product.categories.map((cat) => (
                <span key={cat.id} className="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-[#E0E8E2] text-[#04332D]">
                  {cat.name}
                </span>
              ))}
            </div>
          )}

          {product.description && (
            <p className="text-sm text-gray-600 mb-6 leading-relaxed">{product.description}</p>
          )}

          <div className="mt-auto space-y-5">
            <div className="flex items-center justify-between">
              <span className={`text-2xl md:text-3xl font-bold ${GRADIENT_TEXT}`}>
                S/ {Number(product.price).toFixed(2)}
              </span>
              <span className={`text-xs font-semibold px-4 py-1.5 rounded-full ${
                product.stock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
              }`}>
                {product.stock > 0 ? `Stock: ${product.stock}` : 'Sin stock'}
              </span>
            </div>

            <div className="flex gap-3">
              {canManageProducts && (
                <Link
                  to={`/products/${product.id}/edit`}
                  className={`flex-1 text-center text-sm ${GRADIENT_BG} text-white py-3 rounded-full font-semibold hover:shadow-lg hover:shadow-[#0A6E53]/30 transition-all`}
                >
                  Editar
                </Link>
              )}
              {isCliente && product.stock > 0 && (
                <button
                  onClick={() => { onBuy?.(product); onClose(); }}
                  className={`flex-1 text-sm ${GRADIENT_BG} text-white py-3 rounded-full font-semibold hover:shadow-lg hover:shadow-[#0A6E53]/30 transition-all`}
                >
                  Comprar
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
