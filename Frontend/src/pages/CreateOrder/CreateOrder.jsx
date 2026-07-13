import { useState, useEffect } from 'react';
import { productsAPI, ordersAPI } from '../../api/endpoints';
import LoadingSpinner from '../../components/LoadingSpinner';
import { GRADIENT_TEXT } from '../../theme';
import { useForm } from '../../hooks/useForm';
import ProductSelector from './components/ProductSelector';
import OrderSummary from './components/OrderSummary';

export default function CreateOrder({ onClose, onCreated, preselectedProduct }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { form, handleChange, error, setError, saving, setSaving } = useForm({ shippingAddress: '', recipientName: '', notes: '' });
  const [selectedItems, setSelectedItems] = useState([]);
  const [productSearch, setProductSearch] = useState('');

  useEffect(() => {
    productsAPI.getAll()
      .then((res) => {
        const list = res.data.data || res.data;
        setProducts(list);
        if (preselectedProduct) {
          const found = list.find((p) => p.id === preselectedProduct.id) || preselectedProduct;
          setSelectedItems([{
            productId: found.id,
            productName: found.name,
            quantity: 1,
            price: found.price,
          }]);
        }
      })
      .catch(() => setError('Error al cargar productos'))
      .finally(() => setLoading(false));
  }, []);

  const addItem = (product) => {
    const existing = selectedItems.find((i) => i.productId === product.id);
    if (existing) {
      setSelectedItems(selectedItems.map((i) =>
        i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i
      ));
    } else {
      setSelectedItems([...selectedItems, { productId: product.id, productName: product.name, quantity: 1, price: product.price }]);
    }
  };

  const removeItem = (productId) => {
    setSelectedItems(selectedItems.filter((i) => i.productId !== productId));
  };

  const updateQuantity = (productId, qty) => {
    if (qty < 1) return removeItem(productId);
    setSelectedItems(selectedItems.map((i) => (i.productId === productId ? { ...i, quantity: qty } : i)));
  };

  const total = selectedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedItems.length === 0) { setError('Agrega al menos un producto'); return; }
    if (!form.shippingAddress.trim()) { setError('La direccion de envio es requerida'); return; }
    if (!form.recipientName.trim()) { setError('El nombre del destinatario es requerida'); return; }
    setError('');
    setSaving(true);
    try {
      await ordersAPI.create({
        items: selectedItems.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        shippingAddress: form.shippingAddress,
        recipientName: form.recipientName,
        notes: form.notes,
      });
      onCreated();
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear la orden');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-8 pt-6 pb-2">
          <h2 className={`text-xl font-bold ${GRADIENT_TEXT}`}>Nueva Orden</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors text-lg">✕</button>
        </div>
        <div className="overflow-y-auto px-8 pb-6 flex-1">
          {error && <div className="bg-red-50 text-red-600 text-sm px-4 py-2.5 rounded-xl mb-4 text-center">{error}</div>}
          {loading ? (
            <LoadingSpinner text="Cargando productos..." />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <ProductSelector products={products} search={productSearch} onSearchChange={setProductSearch} onSelect={addItem} />
              </div>
              <div>
                <OrderSummary
                  items={selectedItems}
                  onUpdateQuantity={updateQuantity}
                  onRemove={removeItem}
                  total={total}
                  form={form}
                  onChange={handleChange}
                  error={error}
                  saving={saving}
                  onSubmit={handleSubmit}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
