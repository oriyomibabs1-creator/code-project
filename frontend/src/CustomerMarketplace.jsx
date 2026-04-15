import { useState, useEffect } from 'react';
import axios from 'axios';

function CustomerMarketplace({ addToBasket }) {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [quantities, setQuantities] = useState({}); 
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/products/all');
      setProducts(res.data);
      
      const initialQty = {};
      res.data.forEach(p => initialQty[p.id] = 1);
      setQuantities(initialQty);
    } catch (err) {
      console.error("Error fetching products:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleQtyChange = (id, delta, stock) => {
    setQuantities(prev => {
      const current = prev[id] || 1;
      const newValue = current + delta;
      if (newValue >= 1 && newValue <= stock) {
        return { ...prev, [id]: newValue };
      }
      return prev;
    });
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="text-center p-10 font-bold text-gray-500">Loading Marketplace...</div>;

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-10 max-w-md mx-auto relative">
        <input
          type="text"
          placeholder="Search for fresh produce..."
          className="w-full pl-12 pr-4 py-3 border-2 border-yellow-200 rounded-2xl focus:border-yellow-500 outline-none shadow-sm transition-all"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <span className="absolute left-4 top-3.5 text-xl">🔍</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {filteredProducts.length > 0 ? (
          filteredProducts.map((item) => (
            <div key={item.id} className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all border border-gray-100 overflow-hidden flex flex-col">
              <div className="h-48 w-full bg-gray-50 relative">
                {item.image_url ? (
                  <img src={`http://localhost:5000${item.image_url}`} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-300">No Image</div>
                )}
                <div className="absolute top-2 right-2 bg-white/90 px-2 py-1 rounded-lg font-bold text-green-600 text-sm shadow-sm">
                  £{item.price}
                </div>
              </div>

              <div className="p-4 flex flex-col flex-grow">
                <h3 className="font-bold text-lg text-gray-800">{item.name}</h3>
                <p className="text-xs text-gray-400 mb-2 italic">Stock Available: {item.stock_level}</p>
                <p className="text-sm text-gray-600 line-clamp-2 mb-4 flex-grow">{item.description}</p>
                
                <div className="flex items-center justify-between mb-4 bg-gray-50 p-2 rounded-xl">
                  <button 
                    onClick={() => handleQtyChange(item.id, -1, item.stock_level)}
                    className="w-8 h-8 bg-white border rounded-full font-bold text-yellow-600 hover:bg-yellow-500 hover:text-white transition-colors"
                  >-</button>
                  <span className="font-bold text-gray-700">{quantities[item.id] || 1}</span>
                  <button 
                    onClick={() => handleQtyChange(item.id, 1, item.stock_level)}
                    className="w-8 h-8 bg-white border rounded-full font-bold text-yellow-600 hover:bg-yellow-500 hover:text-white transition-colors"
                  >+</button>
                </div>

                <button 
                  onClick={() => addToBasket(item, quantities[item.id] || 1)}
                  disabled={item.stock_level <= 0}
                  className="w-full bg-yellow-500 text-white py-2 rounded-xl font-bold hover:bg-yellow-600 transition-colors disabled:bg-gray-200 disabled:text-gray-400"
                >
                  {item.stock_level > 0 ? 'Add to Basket' : 'Out of Stock'}
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-20 text-gray-400 font-medium">
            No products match your search.
          </div>
        )}
      </div>
    </div>
  );
}

export default CustomerMarketplace;