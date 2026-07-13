import { INPUT_CLASS, GRADIENT_TEXT, GRADIENT_BG } from '../../../theme';

export default function ProductSelector({ products, search, onSearchChange, onSelect }) {
  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="bg-gray-50 rounded-2xl p-5">
      <h3 className={`font-semibold ${GRADIENT_TEXT} mb-3`}>
        Productos disponibles
      </h3>
      <input
        type="text"
        placeholder="Buscar producto..."
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        className={`${INPUT_CLASS} mb-3`}
      />
      <div className="space-y-2 max-h-[350px] overflow-y-auto">
        {filtered.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">No se encontraron productos.</p>
        ) : (
          filtered.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between border border-[#E0E8E2] rounded-xl p-3 hover:bg-white transition-colors"
            >
              <div>
                <p className="font-medium text-sm">{p.name}</p>
                <p className="text-xs text-gray-500">S/ {Number(p.price).toFixed(2)} | Stock: {p.stock}</p>
              </div>
              <button
                type="button"
                onClick={() => onSelect(p)}
                className={`w-8 h-8 ${GRADIENT_BG} text-white rounded-full font-bold text-lg flex items-center justify-center hover:shadow-lg hover:shadow-[#0A6E53]/30 transition-all`}
              >
                +
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
