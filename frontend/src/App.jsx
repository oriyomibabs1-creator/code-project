import { useEffect, useState } from 'react';
import axios from 'axios';
import Login from './Login';
import CustomerInterface from './CustomerInterface'; // Import new component
import ProducerInterface from './ProducerInterface'; // Import new component

function App() {
  const [showLogin, setShowLogin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
  const token = localStorage.getItem('token');
  const savedUser = JSON.parse(localStorage.getItem('user'));
  
  if (token) {
    setIsLoggedIn(true);
    if (savedUser && savedUser.role) {
      setUserRole(savedUser.role);
    }
  }
}, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setUserRole(null); 
  };

  if (showLogin) {
    return (
      <Login 
        onClose={() => setShowLogin(false)} 
        onLoginSuccess={(userData) => {
          setIsLoggedIn(true);
          setShowLogin(false);
          setUserRole(userData.user.role);
        }} 
      />
    );
  }

  const renderContent = () => {
    if (!isLoggedIn) {
      return (
        <div className="flex flex-col items-center justify-center mt-24 px-4 transition-colors duration-300">
          <div className="text-center max-w-2xl">
            <span className="text-6xl mb-6 block" role="img" aria-label="farm">🚜</span>
            
            <h1 className="text-5xl font-black mb-4 tracking-tight">
              Welcome to <span className="text-green-600">BuyLocal</span>
            </h1>

            <div className="flex items-center justify-center gap-4 my-8">
              <div className="h-px bg-green-500 w-20 opacity-40"></div>
              <p className="text-xl font-bold text-green-600 italic">
                Better environment. Better quality.
              </p>
              <div className="h-px bg-green-500 w-20 opacity-40"></div>
            </div>

            <p className="opacity-75 text-lg mb-10 leading-relaxed max-w-xl mx-auto">
              Connect directly with local producers. Support sustainable farming, reduce food miles, and enjoy the freshest ingredients in your community.
            </p>

            <button 
              onClick={() => setShowLogin(true)}
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-10 rounded-full shadow-xl transition-all hover:scale-105 text-lg"
            >
              Get Started Now
            </button>
            
            <p className="opacity-50 text-sm mt-6">
              You can also use the login button in the top right.
            </p>
          </div>
        </div>
      );
    }

  const savedUser = JSON.parse(localStorage.getItem('user'));
  const welcomeName = savedUser?.nickname || savedUser?.email;

  return (
    <div className="p-4">
      <div className="max-w-7xl mx-auto mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          Hello, <span className="text-green-600">{welcomeName}</span>! 
        </h2>
      </div>
      
      {userRole === 'producer' ? <ProducerInterface /> : <CustomerInterface />}
    </div>
  );
};

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-green-600 shadow-sm border-b">
        <nav className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setUserRole(null)}>
            <span className="text-3xl" role="img" aria-label="wheat">🌾</span>
            <span className="text-2xl font-black tracking-tight text-white">BuyLocal</span>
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