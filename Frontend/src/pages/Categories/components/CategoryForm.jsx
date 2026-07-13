import { GRADIENT_BG, INPUT_CLASS } from '../../../theme';

export default function CategoryForm({ editingCategory, form, onChange, error, saving, onSubmit, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => !saving && onClose()} />
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md p-8">
        <h2 className="text-lg font-bold text-gray-900 mb-4">
          {editingCategory ? 'Editar Categoria' : 'Nueva Categoria'}
        </h2>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
            <input
              required
              minLength={2}
              maxLength={50}
              name="name"
              value={form.name}
              onChange={onChange}
              className={INPUT_CLASS}
              placeholder="Nombre de la categoria"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripcion</label>
            <textarea
              maxLength={200}
              rows={3}
              name="description"
              value={form.description}
              onChange={onChange}
              className={INPUT_CLASS}
              placeholder="Descripcion opcional"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className={`flex-1 py-2.5 ${GRADIENT_BG} rounded-full font-semibold text-white disabled:opacity-50 transition-all`}
            >
              {saving ? 'Guardando...' : editingCategory ? 'Actualizar' : 'Crear'}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-6 py-2.5 border border-gray-300 rounded-full font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
