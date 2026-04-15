import { useState } from 'react';
import axios from 'axios';

function Login({ onClose, onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  
  const [userType, setUserType] = useState('customer');
  const [nickname, setNickname] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    const endpoint = isLogin ? 'login' : 'register';
    
    try {
      const res = await axios.post(
        `http://localhost:5000/api/auth/${endpoint}`,
        { 
          email, 
          password, 
          user_type: userType, 
          nickname: isLogin ? undefined : nickname
        }
      );

      if (isLogin) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        alert('Login successful!');
        if (onLoginSuccess) onLoginSuccess(res.data); 
      } else {
        alert('Registration successful! Please login.');
        setIsLogin(true);
        setPassword('');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='fixed inset-0 bg-green-600 flex items-center justify-center p-4 z-50'>
      <div className='bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl relative'>
        <button onClick={onClose} className='absolute right-4 top-4 text-gray-400 hover:text-gray-600 text-2xl'>&times;</button>
        
        <h2 className='text-3xl font-black tracking-tight text-green-600 mb-6'>{isLogin ? 'BuyLocal🌾' : 'BuyLocal🌾'}</h2>

        {error && <div className='mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm border border-red-200'>{error}</div>}

        <form onSubmit={handleSubmit} className='space-y-4'>
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>Email Address</label>
            <input
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className='w-full p-3 border rounded-lg focus:ring-2 focus:ring-green-600 outline-none'
            />
          </div>

          <div className='relative'>
            <label className='block text-sm font-medium text-gray-700 mb-1'>Password</label>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="min. 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className='w-full p-3 border rounded-lg pr-12 focus:ring-2 focus:ring-green-500 outline-none'
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className='absolute right-3 top-[34px] text-gray-400 hover:text-green-600 font-bold text-xs uppercase'
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          {!isLogin && (
            <>
              <div>
                <label className='block text-sm font-medium text-gray-700 mb-1'>Nickname/Company</label>
                <input 
                  type="text"
                  placeholder="What is your name or company called?"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  required={!isLogin} 
                  className='w-full p-3 border rounded-lg focus:ring-2 focus:ring-green-600 outline-none'
                />
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 mb-1'>I am a...</label>
                <select 
                  value={userType} 
                  onChange={(e) => setUserType(e.target.value)}
                  className='w-full p-3 border rounded-lg bg-white focus:ring-2 focus:ring-green-600 outline-none'
                >
                  <option value="customer">Customer (I want to buy)</option>
                  <option value="producer">Producer (I want to sell)</option>
                </select>
              </div>
            </>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className='w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg transition-all shadow-md active:transform active:scale-95'
          >
            {loading ? 'Processing...' : (isLogin ? 'Login' : 'Register')}
          </button>
        </form>

        <p className='mt-6 text-center text-gray-600'>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button 
            onClick={() => { setIsLogin(!isLogin); setError(''); }}
            className='text-yellow-500 hover:underline font-bold'
          >
            {isLogin ? 'Sign Up' : 'Log In'}
          </button>
        </p>
      </div>
    </div>
  );
}

export default Login;