import { useState, useEffect } from 'react';
import CustomerMarketplace from './CustomerMarketplace';
import LocalFarmMap from './LocalFarmMap'; 
import axios from 'axios';

function CustomerInterface() {
  const [basket, setBasket] = useState([]);
  const [isBasketOpen, setIsBasketOpen] = useState(false);
  const [showCheckoutForm, setShowCheckoutForm] = useState(false);
  const [activeTab, setActiveTab] = useState('marketplace'); 
  const [myOrders, setMyOrders] = useState([]);
  
  const [loyaltyPoints, setLoyaltyPoints] = useState(0);
  const [usePoints, setUsePoints] = useState(false);
  
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('darkMode') === 'true';
  });
  
  const user = JSON.parse(localStorage.getItem('user'));

  const [formData, setFormData] = useState({
    fullName: '', address: '', postcode: '', phone: '',
    cardNumber: '', expiry: '', cvv: '', method: 'delivery'
  });

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('basket')) || [];
    setBasket(saved);
  }, []);

  useEffect(() => {
    localStorage.setItem('basket', JSON.stringify(basket));
  }, [basket]);

  useEffect(() => {
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  const fetchUserData = async () => {
    if (!user || !user.id) return;
    try {
      const ordersRes = await axios.get(`http://localhost:5000/api/products/customer-orders/${user.id}`);
      setMyOrders(ordersRes.data);
      
      const pointsRes = await axios.get(`http://localhost:5000/api/products/loyalty/${user.id}`);
      setLoyaltyPoints(pointsRes.data.loyalty_points);
    } catch (err) {
      console.error("Error fetching user data:", err);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  useEffect(() => {
    if (activeTab === 'orders') fetchUserData();
  }, [activeTab]);

  const handleCancelOrder = async (orderId) => {
    if (window.confirm("Are you sure you want to cancel this order?")) {
      try {
        await axios.post(`http://localhost:5000/api/products/cancel-order/${orderId}`);
        fetchUserData();
      } catch (err) {
        alert("Could not cancel order.");
      }
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm("Are you sure you want to delete your account?")) {
      try {
        await axios.delete(`http://localhost:5000/api/products/account/${user.id}`);
        alert("Account deleted successfully.");
        localStorage.clear();
        window.location.href = '/';
      } catch (err) {
        alert("Failed to delete account.");
      }
    }
  };

  const addToBasket = (product, qty) => {
    setBasket(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + qty } : item);
      }
      return [...prev, { ...product, quantity: qty }];
    });
    alert(`Added ${qty} x ${product.name} to basket!`);
  };

  const removeFromBasket = (id) => {
    setBasket(basket.filter(item => item.id !== id));
  };

  const subtotal = basket.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discountAmount = (usePoints && loyaltyPoints >= 50) ? 5.00 : 0; 
  const finalTotal = Math.max(0, subtotal - discountAmount);

  const handleFinalSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/products/checkout', {
        items: basket.map(item => ({ id: item.id, quantity: item.quantity, price: item.price, producer_id: item.producer_id })),
        customer_id: user.id,
        address: formData.address,
        subtotal: subtotal,
        usePoints: usePoints 
      });
      
      alert(`Success! Order placed. You earned ${res.data.pointsEarned} loyalty points!`);
      setBasket([]);
      localStorage.removeItem('basket');
      setIsBasketOpen(false);
      setShowCheckoutForm(false);
      setUsePoints(false);
      setActiveTab('orders');
      fetchUserData(); 
    } catch (err) {
      alert("Checkout failed.");
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-900'}`}>
      
      <div className="bg-yellow-500 py-6 px-10 flex justify-between items-center text-white shadow-lg sticky top-0 z-40">
        <div className="flex items-center gap-6">
          <div className="flex gap-4">
            <button onClick={() => setActiveTab('marketplace')} className={`px-4 py-2 rounded-full font-bold transition-all ${activeTab === 'marketplace' ? 'bg-white text-yellow-600 shadow-md' : 'border border-white text-white hover:bg-yellow-600'}`}>Market</button>
            <button onClick={() => setActiveTab('map')} className={`px-4 py-2 rounded-full font-bold transition-all ${activeTab === 'map' ? 'bg-white text-yellow-600 shadow-md' : 'border border-white text-white hover:bg-yellow-600'}`}>Farm Map</button>
            <button onClick={() => setActiveTab('orders')} className={`px-4 py-2 rounded-full font-bold transition-all ${activeTab === 'orders' ? 'bg-white text-yellow-600 shadow-md' : 'border border-white text-white hover:bg-yellow-600'}`}>My Orders</button>
            <button onClick={() => setActiveTab('settings')} className={`px-4 py-2 rounded-full font-bold transition-all ${activeTab === 'settings' ? 'bg-white text-yellow-600 shadow-md' : 'border border-white text-white hover:bg-yellow-600'}`}>⚙️ Settings</button>
          </div>
          
          <div className="bg-yellow-600 px-4 py-2 rounded-lg font-bold border border-yellow-400 shadow-inner">
            ⭐ {loyaltyPoints} Points
          </div>

          <button onClick={() => setIsBasketOpen(true)} className="bg-white text-yellow-600 px-6 py-2 rounded-full font-bold shadow-md hover:scale-105 transition-transform">🛒 Basket ({basket.length})</button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        
        {activeTab === 'marketplace' && (
          <CustomerMarketplace addToBasket={addToBasket} />
        )}

        {activeTab === 'map' && (
          <LocalFarmMap />
        )}

        {activeTab === 'orders' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl font-bold">Order History</h2>
            {myOrders.length === 0 ? (
               <p className={`text-center py-20 font-bold border-2 border-dashed rounded-2xl ${darkMode ? 'border-gray-700 text-gray-500' : 'border-gray-200 text-gray-400'}`}>You haven't ordered anything yet.</p>
            ) : (
              myOrders.map(order => (
                <div key={order.id} className={`p-6 rounded-2xl shadow-sm border flex justify-between items-center ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                  <div>
                    <h3 className="font-bold text-lg">{order.name} <span className="text-gray-500">(x{order.quantity})</span></h3>
                    <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Date: {new Date(order.order_date).toLocaleDateString()}</p>
                    <p className="text-xs text-blue-500 font-bold italic mt-1">🚚 Estimated Delivery: 2-5 business days</p>
                    <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-bold uppercase ${order.status === 'cancelled' ? 'bg-red-900 text-red-200' : 'bg-green-100 text-green-700'}`}>
                      {order.status}
                    </span>
                  </div>
                  {order.status === 'pending' && (
                    <button onClick={() => handleCancelOrder(order.id)} className="text-red-500 font-bold hover:underline px-4 py-2 rounded-lg hover:bg-red-50 hover:text-red-600 transition-colors">Cancel</button>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <h2 className="text-3xl font-bold">Account Settings</h2>
            
            <div className={`p-6 rounded-2xl shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="font-bold text-lg">App Appearance</h3>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Toggle between light and dark mode.</p>
                </div>
                <button 
                  onClick={() => setDarkMode(!darkMode)} 
                  className={`px-6 py-2 rounded-full font-bold shadow-md transition-colors ${darkMode ? 'bg-yellow-500 text-gray-900 hover:bg-yellow-400' : 'bg-gray-800 text-white hover:bg-gray-900'}`}
                >
                  {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
                </button>
              </div>
              
              <hr className={`my-6 ${darkMode ? 'border-gray-700' : 'border-gray-100'}`} />
              
              <div>
                <p className={`text-sm mb-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Once you delete your account, all your order history will be permanently erased.
                </p>
                <button 
                  onClick={handleDeleteAccount} 
                  className="px-6 py-2 bg-red-100 text-red-600 font-bold rounded-lg hover:bg-red-600 hover:text-white transition-colors"
                >
                  Delete Account
                </button>
              </div>

            </div>
          </div>
        )}

      </div>

      {isBasketOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-end">
          <div className={`w-full max-w-md h-full flex flex-col shadow-2xl animate-slide-in ${darkMode ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}>
            <div className={`p-6 border-b flex justify-between items-center ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50'}`}>
              <h2 className="text-2xl font-black">{showCheckoutForm ? 'Checkout' : 'Your Basket'}</h2>
              <button onClick={() => { setIsBasketOpen(false); setShowCheckoutForm(false); }} className="text-gray-400 hover:text-red-500 font-bold text-xl">✕</button>
            </div>
            {!showCheckoutForm ? (
              <>
                <div className="p-6 overflow-y-auto flex-grow">
                  {basket.length === 0 ? (
                    <p className="text-center text-gray-400 py-10 font-bold">Empty basket...</p>
                  ) : (
                    basket.map(item => (
                      <div key={item.id} className={`flex justify-between items-center mb-4 border-b pb-4 ${darkMode ? 'border-gray-700' : ''}`}>
                        <div>
                          <p className="font-bold">{item.name}</p>
                          <p className="text-sm text-gray-500">Qty: {item.quantity} x £{item.price}</p>
                        </div>
                        <button onClick={() => removeFromBasket(item.id)} className="text-red-500 text-xs font-bold uppercase hover:bg-red-900 px-2 py-1 rounded">Remove</button>
                      </div>
                    ))
                  )}
                </div>
                <div className={`p-6 border-t ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50'}`}>
                  <div className="flex justify-between text-2xl font-black mb-6">
                    <span>Total:</span>
                    <span className="text-green-500">£{subtotal.toFixed(2)}</span>
                  </div>
                  <button 
                    className="w-full bg-green-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-green-700 disabled:bg-gray-600"
                    disabled={basket.length === 0}
                    onClick={() => setShowCheckoutForm(true)}
                  >
                    Proceed to Checkout
                  </button>
                </div>
              </>
            ) : (
              <form onSubmit={handleFinalSubmit} className="flex-grow flex flex-col overflow-y-auto">
                <div className="p-6 flex-grow space-y-4">
                  <h3 className={`font-bold border-b pb-2 ${darkMode ? 'border-gray-700' : 'text-gray-700'}`}>Delivery Details</h3>
                  <input required placeholder="Full Name" onChange={(e) => setFormData({...formData, fullName: e.target.value})} className={`w-full p-3 border rounded-lg ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : ''}`} />
                  <input required placeholder="Full Address" onChange={(e) => setFormData({...formData, address: e.target.value})} className={`w-full p-3 border rounded-lg ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : ''}`} />
                  <div className="flex gap-2">
                    <input required placeholder="Postcode" onChange={(e) => setFormData({...formData, postcode: e.target.value})} className={`w-1/2 p-3 border rounded-lg ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : ''}`} />
                    <input required placeholder="Phone Number" onChange={(e) => setFormData({...formData, phone: e.target.value})} className={`w-1/2 p-3 border rounded-lg ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : ''}`} />
                  </div>
                  <h3 className={`font-bold border-b pb-2 mt-6 ${darkMode ? 'border-gray-700' : 'text-gray-700'}`}>Payment Details</h3>
                  <input required placeholder="Card Number (16 digits)" maxLength="16" onChange={(e) => setFormData({...formData, cardNumber: e.target.value})} className={`w-full p-3 border rounded-lg mb-2 ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : ''}`} />
                  <div className="flex gap-2">
                    <input required placeholder="MM/YY" onChange={(e) => setFormData({...formData, expiry: e.target.value})} className={`w-1/2 p-3 border rounded-lg ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : ''}`} />
                    <input required placeholder="CVV" maxLength="3" onChange={(e) => setFormData({...formData, cvv: e.target.value})} className={`w-1/2 p-3 border rounded-lg ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : ''}`} />
                  </div>
                </div>
                <div className={`p-6 border-t space-y-4 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50'}`}>
                  {loyaltyPoints >= 50 && (
                    <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-xl flex items-start gap-3 text-yellow-900">
                      <input type="checkbox" id="usePoints" className="mt-1 w-5 h-5 text-yellow-600" checked={usePoints} onChange={(e) => setUsePoints(e.target.checked)} />
                      <label htmlFor="usePoints" className="text-sm font-medium cursor-pointer">
                        Use 50 ⭐ Points for £5.00 off. <br/><span className="text-xs opacity-75">Balance: {loyaltyPoints}</span>
                      </label>
                    </div>
                  )}
                  <div className="flex justify-between items-end">
                    <button type="button" onClick={() => setShowCheckoutForm(false)} className="text-gray-500 font-bold hover:underline mb-2">← Back</button>
                    <div className="text-right">
                      {usePoints && loyaltyPoints >= 50 && <p className="text-sm text-green-500 font-bold mb-1">- £5.00 Discount</p>}
                      <p className="text-3xl font-black">£{finalTotal.toFixed(2)}</p>
                    </div>
                  </div>
                  <button type="submit" className="w-full bg-green-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-green-700 shadow-lg mt-4">Pay Now</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default CustomerInterface;