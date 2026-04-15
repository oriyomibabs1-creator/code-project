import { useState, useEffect } from 'react';
import axios from 'axios';

function ProducerInterface() {
  const [product, setProduct] = useState({ name: '', description: '', price: '', stock_level: '' });
  const [image, setImage] = useState(null);
  const [products, setProducts] = useState([]); 
  const [activeTab, setActiveTab] = useState('inventory'); 
  const [upcomingOrders, setUpcomingOrders] = useState([]);
  
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('darkMode') === 'true';
  });

  const userData = JSON.parse(localStorage.getItem('user'));
  
  useEffect(() => {
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  const fetchProducts = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/products/my-products/${userData.id}`);
      setProducts(res.data);
    } catch (err) {
      console.error("Error fetching products:", err);
    }
  };
  
  const fetchUpcomingOrders = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/products/producer-orders/${userData.id}`);
      setUpcomingOrders(res.data);
    } catch (err) {
      console.error("Error fetching orders:", err);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchUpcomingOrders();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', product.name);
    formData.append('description', product.description);
    formData.append('price', product.price);
    formData.append('stock_level', product.stock_level);
    formData.append('producer_id', userData.id);
    if (image) formData.append('image', image);

    try {
      await axios.post('http://localhost:5000/api/products/add', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('Product added with image!');
      setProduct({ name: '', description: '', price: '', stock_level: '' });
      setImage(null);
      fetchProducts();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await axios.delete(`http://localhost:5000/api/products/${id}`);
        fetchProducts();
      } catch (err) {
        alert("Failed to delete product");
      }
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm("Are you sure you want to delete your account? Your entire inventory will be permanently removed from the marketplace.")) {
      try {
        await axios.delete(`http://localhost:5000/api/products/account/${userData.id}`);
        alert("Account deleted successfully.");
        localStorage.clear();
        window.location.href = '/'; 
      } catch (err) {
        alert("Failed to delete account.");
      }
    }
  };
  
  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-900'}`}>
      <div className="max-w-6xl mx-auto p-8">
        
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Producer Dashboard</h1>
          <span className="bg-green-100 text-green-800 px-4 py-2 rounded-lg font-bold text-sm border border-green-200">
            Farm: {userData?.nickname || 'Producer'}
          </span>
        </div>
        
        <div className={`flex gap-4 mb-8 border-b pb-4 ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
          <button 
            onClick={() => setActiveTab('inventory')}
            className={`px-6 py-2 rounded-lg font-bold transition-colors ${activeTab === 'inventory' ? 'bg-green-600 text-white' : (darkMode ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')}`}
          >
            📦 My Inventory
          </button>
          <button 
            onClick={() => setActiveTab('orders')}
            className={`px-6 py-2 rounded-lg font-bold transition-colors ${activeTab === 'orders' ? 'bg-green-600 text-white' : (darkMode ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')}`}
          >
            🚚 Upcoming Orders ({upcomingOrders.length})
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            className={`px-6 py-2 rounded-lg font-bold transition-colors ${activeTab === 'settings' ? 'bg-green-600 text-white' : (darkMode ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')}`}
          >
            ⚙️ Settings
          </button>
        </div>

        {activeTab === 'inventory' && (
          <>
            <div className={`p-6 rounded-xl shadow-md border mb-10 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              <h2 className="text-xl font-semibold mb-4 text-green-500">Add New Product to Inventory</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <input type="text" placeholder="Product Name" value={product.name} onChange={(e) => setProduct({...product, name: e.target.value})} required className={`w-full p-2 border rounded ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : ''}`} />
                <textarea placeholder="Description" value={product.description} onChange={(e) => setProduct({...product, description: e.target.value})} className={`w-full p-2 border rounded ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : ''}`} />
                
                <div className="space-y-2">
                  <label className="block text-sm font-medium">Product Image</label>
                  <label htmlFor="file-upload" className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${darkMode ? 'border-green-700 bg-gray-700 hover:bg-gray-600' : 'border-green-300 bg-green-50 hover:bg-green-100'}`}>
                    <div className="flex flex-col items-center justify-center pt-5 pb-6 text-green-600">
                      <p className="mb-2 text-sm font-semibold">{image ? `Selected: ${image.name}` : "Click to add image file"}</p>
                    </div>
                    <input id="file-upload" type="file" className="hidden" accept="image/*" onChange={(e) => setImage(e.target.files[0])} />
                  </label>
                </div>
                
                <div className="flex gap-4">
                  <input type="number" placeholder="Price (£)" value={product.price} onChange={(e) => setProduct({...product, price: e.target.value})} required className={`w-1/2 p-2 border rounded ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : ''}`} />
                  <input type="number" placeholder="Stock Level" value={product.stock_level} onChange={(e) => setProduct({...product, stock_level: e.target.value})} required className={`w-1/2 p-2 border rounded ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : ''}`} />
                </div>
                <button type="submit" className="w-full bg-green-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-green-700">List Product</button>
              </form>
            </div>

            <h2 className="text-2xl font-bold mb-6">Live Marketplace Inventory</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((item) => (
                <div key={item.id} className={`rounded-xl shadow-sm border overflow-hidden ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white'}`}>
                  <div className="h-48 w-full bg-gray-200">
                    {item.image_url ? (
                      <img src={`http://localhost:5000${item.image_url}`} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex items-center justify-center h-full text-gray-500 font-bold">NO IMAGE</div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-lg">{item.name}</h3>
                    <p className={`text-sm mb-2 truncate ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{item.description}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-green-500 font-bold">£{item.price}</span>
                      <span className={`text-xs italic ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Stock: {item.stock_level}</span>
                    </div>
                    <button onClick={() => handleDelete(item.id)} className="w-full mt-4 py-2 bg-red-100 text-red-700 border border-red-200 rounded-lg text-sm font-semibold hover:bg-red-600 hover:text-white transition-colors">
                      Delete Product
                    </button>      
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold mb-6">Orders Awaiting Fulfillment</h2>
            {upcomingOrders.length === 0 ? (
              <p className={`italic py-10 text-center border-2 border-dashed rounded-xl ${darkMode ? 'text-gray-500 border-gray-700' : 'text-gray-400'}`}>No pending orders found.</p>
            ) : (
              upcomingOrders.map(order => (
                <div key={order.id} className={`p-6 rounded-xl border shadow-sm flex justify-between items-center ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                  <div>
                    <h3 className="font-bold text-lg text-green-500">{order.name}</h3>
                    <p className="text-sm">Customer: <span className="font-bold">{order.customer_name}</span></p>
                    <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Date: {new Date(order.order_date).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-black">Qty: {order.quantity}</p>
                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-bold mt-2 inline-block">READY TO SHIP</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-2xl space-y-6">
            <h2 className="text-2xl font-bold">Account Settings</h2>
            <div className={`p-6 rounded-2xl shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="font-bold text-lg">App Appearance</h3>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Toggle between light and dark mode.</p>
                </div>
                <button onClick={() => setDarkMode(!darkMode)} className={`px-6 py-2 rounded-full font-bold shadow-md transition-colors ${darkMode ? 'bg-green-600 text-white' : 'bg-gray-800 text-white hover:bg-gray-900'}`}>
                  {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
                </button>
              </div>
              
              <hr className={`my-6 ${darkMode ? 'border-gray-700' : 'border-gray-100'}`} />
              
              <div>
                <p className={`text-sm mb-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Deleting your account will instantly remove all of your products from the public marketplace.
                </p>
                <button onClick={handleDeleteAccount} className="px-6 py-2 bg-red-100 text-red-600 font-bold rounded-lg hover:bg-red-600 hover:text-white transition-colors">
                  Delete Producer Account
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProducerInterface;