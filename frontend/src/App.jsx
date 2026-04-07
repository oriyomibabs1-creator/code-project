import { useEffect, useState } from 'react';
import axios from 'axios';
import Login from './Login';
import CustomerInterface from './CustomerInterface'; // Import new component
import ProducerInterface from './ProducerInterface'; // Import new component

function App() {
  const [showLogin, setShowLogin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState(null); // 'customer', 'producer', or null

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) setIsLoggedIn(true);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setUserRole(null); // Reset role on logout
  };

  if (showLogin) {
    return (
      <Login 
        onClose={() => setShowLogin(false)} 
        onLoginSuccess={(userData) => {// Accept user data from Login.jsx
          setIsLoggedIn(true);
          setShowLogin(false);
          setUserRole(userData.user.role);
        }} 
      />
    );
  }

  // --- RENDERING LOGIC ---
  const renderContent = () => {
  if (!isLoggedIn) {
    return (
      <div className="flex flex-col items-center justify-center mt-20">
        <h1 className="text-4xl font-bold text-gray-800">Welcome to BuyLocal</h1>
        <p className="text-gray-600 text-2xl mt-10">Please login to continue.</p>
      </div>
    );
  }

  // Automatically show the dashboard based on DB role [cite: 4, 8]
  return userRole === 'producer' ? <ProducerInterface /> : <CustomerInterface />;

    if (userRole === 'customer') return <CustomerInterface />;
    if (userRole === 'producer') return <ProducerInterface />;

    // If logged in but no role selected:
    return (
      <div className="flex flex-col items-center justify-center mt-20">
        <h2 className="text-4xl font-bold text-gray-800 mb-12">Are you a Producer or Customer?</h2>
        <div className="flex gap-6">
          <button 
            onClick={() => setUserRole('customer')}
            className="px-8 py-4 bg-yellow-500 text-white rounded-xl font-bold hover:bg-yellow-500 transition-all shadow-lg"
          >
            👤 I am a Customer
          </button>
          <button 
            onClick={() => setUserRole('producer')}
            className="px-8 py-4 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-all shadow-lg"
          >
            🚜 I am a Producer
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <nav className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setUserRole(null)}>
            <span className="text-3xl" role="img" aria-label="wheat">🌾</span>
            <span className="text-2xl font-black tracking-tight text-green-600">BuyLocal</span>
          </div>

          <button 
            className="px-6 py-2 bg-yellow-500 hover:bg-yellow-500 text-white font-semibold rounded-md transition-colors" 
            onClick={isLoggedIn ? handleLogout : () => setShowLogin(true)}
          >
            {isLoggedIn ? 'Logout' : 'Login'}
          </button>
        </nav>
      </header>
      
      <main>
        {renderContent()}
      </main>
    </div>
  );
}
export default App;