import { useState, useEffect } from 'react';
import { GRADIENT_BG } from '../../../theme';

export default function CategoryMultiSelect({ allCategories, selectedIds, onToggle }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!open) return;
    const handleClick = (e) => {
      if (!e.target.closest('[data-cat-dropdown]')) {
        setOpen(false);
        setSearch('');
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  const filtered = allCategories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const selectedNames = allCategories
    .filter((c) => selectedIds.includes(c.id))
    .map((c) => c.name);

  return (
    <div className="relative" data-cat-dropdown>
      <div
        onClick={() => setOpen(!open)}
        className="w-full px-4 py-2 border-b border-gray-300 focus-within:border-[#0A6E53] bg-transparent outline-none text-sm transition-colors cursor-pointer min-h-[38px] flex items-center flex-wrap gap-1"
      >
        {selectedNames.length === 0 && (
          <span className="text-gray-400">Buscar y seleccionar categorias...</span>
        )}
        {allCategories.filter((c) => selectedIds.includes(c.id)).map((cat) => (
          <span
            key={cat.id}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${GRADIENT_BG} text-white`}
          >
            {cat.name}
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onToggle(cat.id); }}
              className="hover:text-red-200 ml-0.5"
            >
              x
            </button>
          </span>
        ))}
      </div>
      {open && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-hidden">
          <div className="p-2 border-b border-gray-100">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar categoria..."
              className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#0A6E53]"
              autoFocus
            />
          </div>
          <ul className="overflow-y-auto max-h-48">
            {filtered.length === 0 ? (
              <li className="px-3 py-2 text-sm text-gray-400">Sin resultados</li>
            ) : (
              filtered.map((cat) => (
                <li
                  key={cat.id}
                  onClick={() => onToggle(cat.id)}
                  className={`px-3 py-2 text-sm cursor-pointer hover:bg-[#F0F3F1] flex items-center gap-2 transition-colors ${
                    selectedIds.includes(cat.id) ? 'bg-[#F0F3F1] text-[#0A6E53] font-medium' : 'text-gray-700'
                  }`}
                >
                  <span className={`w-4 h-4 rounded border flex items-center justify-center text-xs shrink-0 ${
                    selectedIds.includes(cat.id)
                      ? `${GRADIENT_BG} border-transparent text-white`
                      : 'border-gray-300'
                  }`}>
                    {selectedIds.includes(cat.id) && '\u2713'}
                  </span>
                  {cat.name}
                </li>
              ))
            )}
          </ul>
          <div className="p-1.5 border-t border-gray-100">
            <button
              type="button"
              onClick={() => { setOpen(false); setSearch(''); }}
              className="w-full text-center text-xs text-[#0A6E53] hover:text-[#04332D] py-1 font-medium"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
