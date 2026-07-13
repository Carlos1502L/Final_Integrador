import { useState, useEffect } from 'react';
import { productsAPI, categoriesAPI } from '../../api/endpoints';
import ProductCard from './components/ProductCard';
import ProductDetailModal from './components/ProductDetailModal';
import LoadingSpinner from '../../components/LoadingSpinner';
import CreateOrder from '../CreateOrder/CreateOrder';
import { useAuth } from '../../context/AuthContext';
import { GRADIENT_TEXT, INPUT_CLASS } from '../../theme';

export default function Products() {
  const { isCliente } = useAuth();
  const [products, setProducts] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [detailProduct, setDetailProduct] = useState(null);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [preselectedProduct, setPreselectedProduct] = useState(null);

  useEffect(() => {
    Promise.all([
      productsAPI.getAll().catch(() => ({ data: [] })),
      categoriesAPI.getAll().catch(() => ({ data: [] })),
    ]).then(([prodRes, catRes]) => {
      setProducts(prodRes.data?.data || prodRes.data || []);
      setAllCategories(catRes.data?.data || catRes.data || []);
    }).finally(() => setLoading(false));
  }, []);

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCategory = !categoryFilter || (p.categories || []).some((c) => String(c.id) === categoryFilter);
    return matchSearch && matchCategory;
  });

  const handleView = (product) => setDetailProduct(product);

  const handleBuyFromDetail = (product) => {
    setDetailProduct(null);
    setPreselectedProduct(product);
    setShowOrderModal(true);
  };

  const handleOrderCreated = () => {
    setShowOrderModal(false);
    setPreselectedProduct(null);
  };

  if (loading) return <LoadingSpinner text="Cargando productos..." />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <h1 className={`text-2xl font-bold ${GRADIENT_TEXT}`}>Productos</h1>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className={`${INPUT_CLASS} w-full sm:w-auto`}
          >
            <option value="">Todas las categorias</option>
            {allCategories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Buscar producto..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`${INPUT_CLASS} w-full sm:w-64`}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="text-gray-500 text-center py-12">No se encontraron productos.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} onView={handleView} />
          ))}
        </div>
      )}

      {detailProduct && (
        <ProductDetailModal
          product={detailProduct}
          onClose={() => setDetailProduct(null)}
          onBuy={isCliente ? handleBuyFromDetail : undefined}
        />
      )}

      {showOrderModal && (
        <CreateOrder
          onClose={() => { setShowOrderModal(false); setPreselectedProduct(null); }}
          onCreated={handleOrderCreated}
          preselectedProduct={preselectedProduct}
        />
      )}
    </div>
  );
}
