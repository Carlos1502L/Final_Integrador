import { GRADIENT_BG, COLORS } from '../../../theme';

export default function CategoryCard({ category, onEdit, onDelete }) {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-4 hover:shadow-[#0A6E53]/20 transition-shadow">
      <div className="flex items-center justify-between mb-2">
        <div className={`w-8 h-8 ${GRADIENT_BG} rounded-lg flex items-center justify-center shrink-0`}>
          <span className="text-white font-bold text-sm">{category.name.charAt(0)}</span>
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => onEdit(category)}
            className="text-gray-400 hover:text-[#0A6E53] transition-colors"
            title="Editar"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={() => onDelete(category)}
            className="text-gray-400 hover:text-red-600 transition-colors"
            title="Eliminar"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
      <h3 className="font-semibold text-gray-900 text-sm truncate">{category.name}</h3>
      {category.description && (
        <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{category.description}</p>
      )}
    </div>
  );
}
