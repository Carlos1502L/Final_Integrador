import { GRADIENT_TEXT, GRADIENT_BG_BR, COLORS } from '../../../theme';

export default function ProductCard({ product, onView }) {
  return (
    <div
      onClick={() => onView?.(product)}
      className="bg-white rounded-3xl shadow-2xl overflow-hidden hover:shadow-[#0A6E53]/20 transition-shadow cursor-pointer"
    >
      {product.image ? (
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-48 object-cover"
        />
      ) : (
        <div className={`${GRADIENT_BG_BR} h-48 flex items-center justify-center`}>
          <span className="text-5xl">📦</span>
        </div>
      )}
      <div className="p-5">
        <h3 className="font-semibold text-gray-900 truncate">{product.name}</h3>
        {(product.categories || []).length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {product.categories.map((cat) => (
              <span key={cat.id} className="inline-block text-xs font-semibold px-2 py-0.5 rounded-full bg-[#E0E8E2] text-[#04332D]">
                {cat.name}
              </span>
            ))}
          </div>
        )}
        {product.description && (
          <p className="text-sm text-gray-500 mt-1 line-clamp-2">{product.description}</p>
        )}
        <div className="flex items-center justify-between mt-3">
          <span className={`text-lg font-bold ${GRADIENT_TEXT}`}>
            S/ {Number(product.price).toFixed(2)}
          </span>
          <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
            product.stock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}>
            Stock: {product.stock}
          </span>
        </div>
      </div>
    </div>
  );
}
