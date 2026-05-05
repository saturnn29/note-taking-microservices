import React, { useState, useEffect } from 'react';
import { LogIn, LogOut, UserPlus, ShoppingCart, RefreshCw } from 'lucide-react';

const App = () => {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  const [products, setProducts] = useState([]);
  const [view, setView] = useState('products'); // 'products', 'login', 'register'
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // Form states
  const [authForm, setAuthForm] = useState({ username: '', password: '', email: '' });
  const [quantities, setQuantities] = useState({});

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/products/');
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch products', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAuth = async (type) => {
    setLoading(true);
    setMessage(null);
    try {
      const endpoint = type === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body = type === 'login' 
        ? { username: authForm.username, password: authForm.password }
        : authForm;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();

      if (res.ok) {
        if (type === 'login') {
          setUser(data);
          localStorage.setItem('user', JSON.stringify(data));
          setView('products');
          setMessage({ type: 'success', text: 'Welcome back!' });
        } else {
          setMessage({ type: 'success', text: 'Registration successful! Please login.' });
          setView('login');
        }
      } else {
        setMessage({ type: 'error', text: data.error || 'Authentication failed' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Connection error' });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
    setMessage({ type: 'success', text: 'Logged out successfully' });
  };

  const handleOrder = async (productId) => {
    if (!user) {
      setView('login');
      setMessage({ type: 'error', text: 'Please login to place orders' });
      return;
    }

    const qty = parseInt(quantities[productId] || 1);
    setLoading(true);
    try {
      const res = await fetch('/api/orders/', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({
          items: [{ product_id: productId, quantity: qty }]
        })
      });
      const data = await res.json();

      if (res.ok) {
        setMessage({ type: 'success', text: `Order #${data.id} placed successfully!` });
        fetchProducts(); // Refresh stock
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to place order' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Connection error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
      {/* Navbar */}
      <nav className="bg-gray-800 border-b border-gray-700 px-6 py-4 flex justify-between items-center sticky top-0 z-10 shadow-lg">
        <h1 className="text-2xl font-black bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
          LAB STORE
        </h1>
        <div className="flex items-center gap-4">
          <button onClick={() => setView('products')} className="hover:text-blue-400 transition">Products</button>
          {user ? (
            <div className="flex items-center gap-4">
              <span className="text-gray-400">Hello, <span className="text-emerald-400 font-bold">{user.user.username}</span></span>
              <button onClick={handleLogout} className="flex items-center gap-1 bg-red-500/10 text-red-400 px-3 py-1.5 rounded-lg border border-red-500/20 hover:bg-red-500 hover:text-white transition">
                <LogOut size={16} /> Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button onClick={() => setView('login')} className="flex items-center gap-1 px-3 py-1.5 hover:text-blue-400 transition">
                <LogIn size={16} /> Login
              </button>
              <button onClick={() => setView('register')} className="flex items-center gap-1 bg-blue-600 text-white px-4 py-1.5 rounded-lg hover:bg-blue-700 transition">
                <UserPlus size={16} /> Register
              </button>
            </div>
          )}
        </div>
      </nav>

      <main className="max-w-6xl mx-auto p-6">
        {message && (
          <div className={`mb-6 p-4 rounded-xl border ${message.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
            {message.text}
          </div>
        )}

        {view === 'products' && (
          <div>
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-bold">Available Products</h2>
              <button onClick={fetchProducts} disabled={loading} className="p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition disabled:opacity-50">
                <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map(product => (
                <div key={product.id} className="bg-gray-800 border border-gray-700 rounded-2xl p-6 hover:border-blue-500/50 transition shadow-xl">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold">{product.name}</h3>
                      <p className="text-gray-400 text-sm mt-1">{product.description}</p>
                    </div>
                    <span className="text-2xl font-black text-emerald-400">${product.price}</span>
                  </div>
                  
                  <div className="mt-6 flex items-center gap-3">
                    <div className="flex-1">
                      <label className="text-xs text-gray-500 uppercase font-bold mb-1 block">Quantity</label>
                      <input 
                        type="number" 
                        min="1" 
                        max={product.stock}
                        value={quantities[product.id] || 1}
                        onChange={(e) => setQuantities({...quantities, [product.id]: e.target.value})}
                        className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                    </div>
                    <button 
                      onClick={() => handleOrder(product.id)}
                      disabled={loading || product.stock <= 0}
                      className="mt-5 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 text-white font-bold py-2.5 px-6 rounded-lg transition"
                    >
                      <ShoppingCart size={18} /> {product.stock > 0 ? 'Buy Now' : 'Out of Stock'}
                    </button>
                  </div>
                  <div className="mt-3 text-xs text-gray-500">
                    Inventory: <span className={product.stock > 10 ? 'text-emerald-500' : 'text-orange-500'}>{product.stock} units left</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(view === 'login' || view === 'register') && (
          <div className="max-w-md mx-auto bg-gray-800 border border-gray-700 rounded-3xl p-8 shadow-2xl mt-12">
            <h2 className="text-3xl font-bold mb-6 text-center">{view === 'login' ? 'Welcome Back' : 'Join Us'}</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-bold text-gray-400 mb-1 block">Username</label>
                <input 
                  type="text" 
                  value={authForm.username}
                  onChange={(e) => setAuthForm({...authForm, username: e.target.value})}
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none" 
                  placeholder="Enter your username"
                />
              </div>
              {view === 'register' && (
                <div>
                  <label className="text-sm font-bold text-gray-400 mb-1 block">Email Address</label>
                  <input 
                    type="email" 
                    value={authForm.email}
                    onChange={(e) => setAuthForm({...authForm, email: e.target.value})}
                    className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none" 
                    placeholder="email@example.com"
                  />
                </div>
              )}
              <div>
                <label className="text-sm font-bold text-gray-400 mb-1 block">Password</label>
                <input 
                  type="password" 
                  value={authForm.password}
                  onChange={(e) => setAuthForm({...authForm, password: e.target.value})}
                  className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none" 
                  placeholder="••••••••"
                />
              </div>
              <button 
                onClick={() => handleAuth(view)}
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-bold py-3 rounded-xl transition mt-4 disabled:opacity-50 shadow-lg shadow-blue-500/20"
              >
                {loading ? 'Processing...' : (view === 'login' ? 'Sign In' : 'Create Account')}
              </button>
              <p className="text-center text-gray-400 text-sm mt-6">
                {view === 'login' ? "Don't have an account?" : "Already have an account?"}
                <button 
                  onClick={() => setView(view === 'login' ? 'register' : 'login')}
                  className="text-blue-400 font-bold ml-1 hover:underline"
                >
                  {view === 'login' ? 'Sign Up' : 'Sign In'}
                </button>
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
