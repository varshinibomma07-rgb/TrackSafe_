import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Train } from 'lucide-react';
import api from '../services/api';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/login', { email, password });
      login(res.data.token, { id: res.data.id, name: res.data.name, role: res.data.role });
      
      if (res.data.role === 'admin') navigate('/admin');
      else navigate('/repairer');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0f1a] flex flex-col items-center justify-center p-4">
      <div className="mb-8 flex flex-col items-center">
        <div className="bg-[#1a1512] p-4 rounded-2xl mb-4 shadow-lg shadow-orange-900/20">
          <Train className="h-10 w-10 text-orange-500" />
        </div>
        <h2 className="text-3xl font-bold text-center text-white tracking-wide mb-2 font-mono">Welcome Back</h2>
        <p className="text-center text-slate-400 text-sm">Sign in to track surveillance portal</p>
      </div>

      <div className="max-w-md w-full bg-[#151c2c] rounded-2xl shadow-2xl overflow-hidden border border-slate-800">
        <div className="px-8 py-10">
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 p-4 mb-6 rounded-lg text-center">
              <p className="text-red-400 text-sm font-medium">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <input
                type="email"
                required
                className="w-full px-4 py-3.5 rounded-lg border border-slate-700 bg-[#0f172a] text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-all placeholder-slate-500"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <input
                type="password"
                required
                className="w-full px-4 py-3.5 rounded-lg border border-slate-700 bg-[#0f172a] text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-all placeholder-slate-500"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="w-full bg-orange-500 text-black font-bold text-lg py-3.5 px-4 rounded-lg hover:bg-orange-600 focus:ring-4 focus:ring-orange-500/30 transition-all shadow-lg mt-2"
            >
              Sign In
            </button>
          </form>
        </div>
        <div className="px-8 pb-8 text-center space-y-3">
          <p className="text-sm text-slate-400">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-orange-500 hover:text-orange-400 transition-colors">Sign up here</Link>
          </p>
          <div className="pt-4 border-t border-slate-800">
              <p className="text-sm text-slate-400">
                Witnessed a defect?{' '}
                <Link to="/upload" className="font-semibold text-emerald-500 hover:text-emerald-400 transition-colors">Report Issue Anonymously</Link>
              </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
