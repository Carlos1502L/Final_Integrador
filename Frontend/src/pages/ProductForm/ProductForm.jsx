import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { productsAPI, categoriesAPI } from '../../api/endpoints';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useForm } from '../../hooks/useForm';
import { GRADIENT_TEXT, GRADIENT_BG, INPUT_CLASS } from '../../theme';
import CategoryMultiSelect from './components/CategoryMultiSelect';
import ImageUpload from './components/ImageUpload';

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const [loading, setLoading] = useState(isEdit);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [allCategories, setAllCategories] = useState([]);
  const [imagePreview, setImagePreview] = useState('');
  const { form, setForm, handleChange, error, setError, saving, submit } = useForm({
    name: '', description: '', price: '', purchasePrice: '', stock: '', image: '', categoryIds: [],
  });

  useEffect(() => {
    categoriesAPI.getAll().then((res) => {
      setAllCategories(res.data.data || res.data || []);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (isEdit) {
      productsAPI.getById(id).then((res) => {
        const p = res.data.data || res.data;
        setForm({
          name: p.name || '', description: p.description || '', price: p.price || '',
          purchasePrice: p.purchasePrice || '', stock: p.stock || '', image: p.image || '',
          categoryIds: (p.categories || []).map((c) => c.id),
        });
        setImagePreview(p.image || '');
      }).catch(() => setError('Producto no encontrado'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const handleCategoryToggle = (catId) => {
    setForm((prev) => {
      const ids = prev.categoryIds.includes(catId)
        ? prev.categoryIds.filter((id) => id !== catId)
        : [...prev.categoryIds, catId];
      return { ...prev, categoryIds: ids };
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((prev) => ({ ...prev, image: reader.result }));
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setForm((prev) => ({ ...prev, image: '' }));
    setImagePreview('');
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await productsAPI.delete(id);
      navigate('/products');
    } catch (err) {
      setError(err.response?.data?.message || 'Error al eliminar el producto');
      setShowDeleteConfirm(false);
    } finally {
      setDeleting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await submit(async () => {
        const payload = {
          ...form,
          price: parseFloat(form.price),
          purchasePrice: form.purchasePrice ? parseFloat(form.purchasePrice) : null,
          stock: parseInt(form.stock, 10),
        };
        if (isEdit) { await productsAPI.update(id, payload); }
        else { await productsAPI.create(payload); }
        navigate('/products');
      });
    } catch {
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-lg mx-auto">
      <h1 className={`text-2xl font-bold ${GRADIENT_TEXT} mb-6`}>
        {isEdit ? 'Editar Producto' : 'Nuevo Producto'}
      </h1>

      {error && <div className="bg-red-50 text-red-600 text-sm px-4 py-2.5 rounded-xl mb-4 text-center">{error}</div>}

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-2xl p-5 md:p-8 space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
          <input name="name" required minLength={2} maxLength={100} value={form.name} onChange={handleChange} className={INPUT_CLASS} placeholder="Nombre del producto" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Categorias</label>
          {allCategories.length === 0 ? (
            <p className="text-sm text-gray-400">No hay categorias disponibles. Crea una en la seccion de Categorias.</p>
          ) : (
            <CategoryMultiSelect allCategories={allCategories} selectedIds={form.categoryIds} onToggle={handleCategoryToggle} />
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Descripcion</label>
          <textarea name="description" maxLength={500} rows={3} value={form.description} onChange={handleChange} className={INPUT_CLASS} placeholder="Descripcion del producto" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Imagen del producto</label>
          <ImageUpload preview={imagePreview} onChange={handleImageChange} onRemove={handleRemoveImage} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Precio compra (S/)</label>
            <input name="purchasePrice" type="number" min={0} step={0.01} value={form.purchasePrice} onChange={handleChange} className={INPUT_CLASS} placeholder="0.00" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Precio venta (S/) *</label>
            <input name="price" type="number" required min={0} step={0.01} value={form.price} onChange={handleChange} className={INPUT_CLASS} placeholder="0.00" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stock *</label>
            <input name="stock" type="number" required min={0} value={form.stock} onChange={handleChange} className={INPUT_CLASS} placeholder="0" />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={saving} className={`flex-1 py-2.5 ${GRADIENT_BG} rounded-full font-semibold text-white disabled:opacity-50 transition-all`}>
            {saving ? 'Guardando...' : isEdit ? 'Actualizar' : 'Crear Producto'}
          </button>
          <button type="button" onClick={() => navigate('/products')} className="px-6 py-2.5 border border-gray-300 rounded-full font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            Cancelar
          </button>
        </div>

        {isEdit && (
          <div className="pt-3 border-t border-[#E0E8E2]">
            <button type="button" onClick={() => setShowDeleteConfirm(true)} className="w-full py-2.5 rounded-full font-semibold text-sm text-red-600 border border-red-200 hover:bg-red-50 transition-colors">
              Eliminar producto
            </button>
          </div>
        )}
      </form>

      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => !deleting && setShowDeleteConfirm(false)} />
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-sm p-8 text-center">
            <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
              <svg className="w-7 h-7 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Eliminar producto</h3>
            <p className="text-sm text-gray-500 mb-6">Estas seguro que deseas eliminar <strong>{form.name}</strong>? Esta accion no se puede deshacer.</p>
            <div className="flex gap-3">
              <button onClick={() => setShowDeleteConfirm(false)} disabled={deleting} className="flex-1 py-2.5 border border-gray-300 rounded-full font-medium text-gray-700 hover:bg-gray-50 transition-colors text-sm disabled:opacity-50">Cancelar</button>
              <button onClick={handleDelete} disabled={deleting} className="flex-1 py-2.5 bg-red-600 text-white rounded-full font-semibold text-sm hover:bg-red-700 disabled:opacity-50 transition-colors">{deleting ? 'Eliminando...' : 'Eliminar'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
