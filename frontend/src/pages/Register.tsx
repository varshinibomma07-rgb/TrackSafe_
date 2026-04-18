import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Train } from 'lucide-react';
import api from '../services/api';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'repairer',
    region: ''
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/register', formData);
      login(res.data.token, { id: res.data.id, name: res.data.name, role: res.data.role });
      
      if (res.data.role === 'admin') navigate('/admin');
      else navigate('/repairer');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0f1a] flex flex-col items-center justify-center p-4 py-12">
      <div className="mb-8 flex flex-col items-center">
        <div className="bg-[#1a1512] p-4 rounded-2xl mb-4 shadow-lg shadow-orange-900/20">
          <Train className="h-10 w-10 text-orange-500" />
        </div>
        <h2 className="text-3xl font-bold text-center text-white tracking-wide mb-2 font-mono">RailGuard AI</h2>
        <p className="text-center text-slate-400 text-sm">Create Account to join the track surveillance portal</p>
      </div>

      <div className="max-w-md w-full bg-[#151c2c] rounded-2xl shadow-2xl overflow-hidden border border-slate-800">
        <div className="px-8 py-10">
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 p-4 mb-6 rounded-lg text-center">
              <p className="text-red-400 text-sm font-medium">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <input
                type="text"
                name="name"
                required
                className="w-full px-4 py-3.5 rounded-lg border border-slate-700 bg-[#0f172a] text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-all placeholder-slate-500"
                placeholder="Full Name"
                onChange={handleChange}
              />
            </div>
            <div>
              <input
                type="email"
                name="email"
                required
                className="w-full px-4 py-3.5 rounded-lg border border-slate-700 bg-[#0f172a] text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-all placeholder-slate-500"
                placeholder="Email Address"
                onChange={handleChange}
              />
            </div>
            <div>
              <input
                type="password"
                name="password"
                required
                className="w-full px-4 py-3.5 rounded-lg border border-slate-700 bg-[#0f172a] text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-all placeholder-slate-500"
                placeholder="Password"
                onChange={handleChange}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <select
                  name="role"
                  className="w-full px-4 py-3.5 rounded-lg border border-slate-700 bg-[#0f172a] text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-all"
                  onChange={handleChange}
                  value={formData.role}
                >
                  <option value="repairer">Repairer</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <input
                  type="text"
                  name="region"
                  className="w-full px-4 py-3.5 rounded-lg border border-slate-700 bg-[#0f172a] text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-all placeholder-slate-500"
                  placeholder="Region (e.g. North)"
                  onChange={handleChange}
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-orange-500 text-black font-bold text-lg py-3.5 px-4 rounded-lg hover:bg-orange-600 focus:ring-4 focus:ring-orange-500/30 transition-all shadow-lg mt-4"
            >
              Sign Up
            </button>
          </form>
        </div>
        <div className="px-8 pb-8 text-center">
          <p className="text-sm text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-orange-500 hover:text-orange-400 transition-colors">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
