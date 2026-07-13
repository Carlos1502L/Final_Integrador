import { GRADIENT_TEXT, GRADIENT_BG, INPUT_CLASS } from '../../../theme';

export default function OrderSummary({ items, onUpdateQuantity, onRemove, total, form, onChange, error, saving, onSubmit }) {
  return (
    <form onSubmit={onSubmit} className="bg-gray-50 rounded-2xl p-5 space-y-4">
      <h3 className={`font-semibold ${GRADIENT_TEXT}`}>Resumen</h3>

      {items.length === 0 ? (
        <p className="text-sm text-gray-500">No hay productos seleccionados</p>
      ) : (
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {items.map((item) => (
            <div key={item.productId} className="flex items-center justify-between text-sm bg-white rounded-xl px-3 py-2">
              <div className="flex-1">
                <p className="font-medium">{item.productName}</p>
                <div className="flex items-center gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(item.productId, item.quantity - 1)}
                    className="w-6 h-6 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 text-xs"
                  >
                    -
                  </button>
                  <span className="w-6 text-center">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
                    className="w-6 h-6 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 text-xs"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(item.productId)}
                    className="text-red-500 hover:text-red-700 text-xs ml-2"
                  >
                    Quitar
                  </button>
                </div>
              </div>
              <p className="font-semibold">S/ {(item.price * item.quantity).toFixed(2)}</p>
            </div>
          ))}
        </div>
      )}

      <div className="border-t border-[#E0E8E2] pt-3">
        <p className="flex justify-between font-bold text-sm">
          <span>Total</span>
          <span className={GRADIENT_TEXT}>S/ {total.toFixed(2)}</span>
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Direccion de envio *</label>
        <input
          required
          name="shippingAddress"
          value={form.shippingAddress}
          onChange={onChange}
          className={INPUT_CLASS}
          placeholder="Av. Principal 123"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Destinatario *</label>
        <input
          required
          name="recipientName"
          value={form.recipientName}
          onChange={onChange}
          className={INPUT_CLASS}
          placeholder="Nombre del destinatario"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Notas</label>
        <textarea
          rows={2}
          name="notes"
          value={form.notes}
          onChange={onChange}
          className={INPUT_CLASS}
          placeholder="Instrucciones de entrega"
        />
      </div>

      <button
        type="submit"
        disabled={saving || items.length === 0}
        className={`w-full py-2.5 ${GRADIENT_BG} rounded-full font-semibold text-white disabled:opacity-50 transition-all`}
      >
        {saving ? 'Creando...' : 'Crear Orden'}
      </button>
    </form>
  );
}
