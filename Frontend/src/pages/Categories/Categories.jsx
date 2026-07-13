import { useState } from 'react';
import { categoriesAPI } from '../../api/endpoints';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useForm } from '../../hooks/useForm';
import { useFetch } from '../../hooks/useFetch';
import { GRADIENT_TEXT, BTN_PRIMARY_SM } from '../../theme';
import CategoryCard from './components/CategoryCard';
import CategoryForm from './components/CategoryForm';
import CategoryDeleteConfirm from './components/CategoryDeleteConfirm';

export default function Categories() {
  const { data: categories, setData: setCategories, loading, refetch } = useFetch(categoriesAPI.getAll);
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const { form, handleChange, error, setError, saving, submit, reset } = useForm({ name: '', description: '' });

  const openCreate = () => {
    setEditingCategory(null);
    reset({ name: '', description: '' });
    setShowForm(true);
  };

  const openEdit = (cat) => {
    setEditingCategory(cat);
    reset({ name: cat.name, description: cat.description || '' });
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await submit(async () => {
        if (editingCategory) {
          await categoriesAPI.update(editingCategory.id, form);
        } else {
          await categoriesAPI.create(form);
        }
        setShowForm(false);
        refetch();
      });
    } catch {
    }
  };

  const handleDelete = async (id) => {
    setDeleting(true);
    try {
      await categoriesAPI.delete(id);
      setShowDeleteConfirm(null);
      refetch();
    } catch (err) {
      setError(err.response?.data?.message || 'Error al eliminar la categoria');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Cargando categorias..." />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className={`text-2xl font-bold ${GRADIENT_TEXT}`}>Categorias</h1>
        <button
          onClick={openCreate}
          className={`flex items-center gap-2 ${BTN_PRIMARY_SM}`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nueva Categoria
        </button>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 text-sm px-4 py-2.5 rounded-xl mb-4 text-center">{error}</div>
      )}

      {categories.length === 0 ? (
        <p className="text-gray-500 text-center py-12">No hay categorias registradas.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {categories.map((cat) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              onEdit={openEdit}
              onDelete={setShowDeleteConfirm}
            />
          ))}
        </div>
      )}

      {showForm && (
        <CategoryForm
          editingCategory={editingCategory}
          form={form}
          onChange={handleChange}
          error={error}
          saving={saving}
          onSubmit={handleSave}
          onClose={() => setShowForm(false)}
        />
      )}

      {showDeleteConfirm && (
        <CategoryDeleteConfirm
          category={showDeleteConfirm}
          deleting={deleting}
          onConfirm={() => handleDelete(showDeleteConfirm.id)}
          onCancel={() => setShowDeleteConfirm(null)}
        />
      )}
    </div>
  );
}
