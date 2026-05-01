import { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Train, MapPin, Upload, AlertCircle, CheckCircle2, ShieldAlert } from 'lucide-react';
import axios from 'axios';
import api from '../services/api';

const Auth = () => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');

  useEffect(() => {
    if (location.pathname === '/register') setActiveTab('register');
    else setActiveTab('login');
  }, [location.pathname]);

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-4">
      <div className="max-w-[1000px] w-full grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">

        {/* Left Side: Branding/Info */}
        <div className="hidden lg:flex flex-col space-y-8">
          <div className="w-full mb-4">
            <Link to="/upload" className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-black font-black uppercase tracking-widest rounded-2xl transition-all shadow-2xl hover:-translate-y-1">
              <Upload className="h-6 w-6" />
              Raise Complaint
            </Link>
          </div>
          <div className="bg-orange-500/10 w-fit p-4 rounded-3xl border border-orange-500/20 shadow-2xl shadow-orange-500/10">
            <Train className="h-12 w-12 text-orange-500" />
          </div>
          <div>
            <h1 className="text-5xl font-black text-white tracking-tighter leading-none mb-4">
              SECURE THE <br />
              <span className="text-orange-500">RAILS.</span>
            </h1>
            <p className="text-slate-400 text-lg max-w-md leading-relaxed">
              Advanced AI-powered monitoring for real-time defect detection and automated track maintenance scheduling.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800">
              <ShieldAlert className="text-orange-500 mb-2 h-6 w-6" />
              <h4 className="text-white font-bold">AI Detection</h4>
              <p className="text-xs text-slate-500">Automatic defect classification</p>
            </div>
            <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800">
              <MapPin className="text-orange-500 mb-2 h-6 w-6" />
              <h4 className="text-white font-bold">Precise Location</h4>
              <p className="text-xs text-slate-500">GPS & landmark mapping</p>
            </div>
          </div>
        </div>

        {/* Right Side: Auth Card */}
        <div className="glass-card rounded-[2rem] overflow-hidden flex flex-col h-fit lg:min-h-[600px]">
          <div className="flex border-b border-slate-800/50">
            <button onClick={() => setActiveTab('login')} className={`flex-1 py-5 text-center font-bold transition-all ${activeTab === 'login' ? 'text-orange-500 bg-orange-500/5 border-b-2 border-orange-500' : 'text-slate-500 hover:text-slate-300'}`}>LOGIN</button>
            <button onClick={() => setActiveTab('register')} className={`flex-1 py-5 text-center font-bold transition-all ${activeTab === 'register' ? 'text-orange-500 bg-orange-500/5 border-b-2 border-orange-500' : 'text-slate-500 hover:text-slate-300'}`}>REGISTER</button>
          </div>

          <div className="p-8 md:p-10 flex-1 flex flex-col justify-center">
            {/* Mobile Raise Complaint Button */}
            <div className="lg:hidden w-full mb-8">
              <Link to="/upload" className="flex items-center justify-center gap-3 w-full px-6 py-4 bg-orange-500 hover:bg-orange-600 text-black font-black uppercase tracking-widest rounded-2xl transition-all shadow-xl active:scale-95">
                <Upload className="h-5 w-5" />
                REPORT ISSUE AS GUEST
              </Link>
            </div>
            {activeTab === 'login' && <LoginForm setActiveTab={setActiveTab} />}
            {activeTab === 'register' && <RegisterForm setActiveTab={setActiveTab} />}
          </div>
        </div>
      </div>
    </div>
  );
};

interface FormProps {
  setActiveTab: (tab: 'login' | 'register') => void;
}

const LoginForm = ({ setActiveTab }: FormProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/login', { email, password });
      login(res.data.token, { id: res.data.id, name: res.data.name, role: res.data.role });
      if (res.data.role === 'admin') navigate('/admin');
      else if (res.data.role === 'repairer') navigate('/repairer');
      else navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-8 lg:hidden">
        <Train className="h-10 w-10 text-orange-500 mx-auto mb-2" />
        <h2 className="text-2xl font-bold text-white">Welcome Back</h2>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/50 p-4 rounded-xl flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
          <p className="text-red-400 text-sm font-medium">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="email" required className="input-field" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input type="password" required className="input-field" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit" disabled={isLoading} className="w-full btn-primary py-4 text-lg mt-2">
          {isLoading ? 'SIGNING IN...' : 'SIGN IN'}
        </button>
      </form>

      <div className="text-center pt-4">
        <p className="text-slate-500 text-sm">
          Not registered? <button onClick={() => setActiveTab('register')} className="text-orange-500 font-bold hover:underline">Create an account</button>
        </p>
      </div>

      <div className="mt-8 pt-6 border-t border-slate-800">
        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-4">Quick Demo Access</p>
        <div className="flex gap-3">
          <button onClick={() => { setEmail('admin@railway.com'); setPassword('admin123'); }} className="flex-1 py-2 text-xs bg-slate-800/50 hover:bg-slate-800 text-slate-400 border border-slate-700/50 rounded-lg transition-all">ADMIN</button>
          <button onClick={() => { setEmail('john@railway.com'); setPassword('john123'); }} className="flex-1 py-2 text-xs bg-slate-800/50 hover:bg-slate-800 text-slate-400 border border-slate-700/50 rounded-lg transition-all">REPAIRER</button>
        </div>
      </div>
    </div>
  );
};

const RegisterForm = ({ setActiveTab }: FormProps) => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'user', region: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/register', formData);
      login(res.data.token, { id: res.data.id, name: res.data.name, role: res.data.role });
      if (res.data.role === 'admin') navigate('/admin');
      else if (res.data.role === 'repairer') navigate('/repairer');
      else navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed. Try a different email.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-500/10 border border-red-500/50 p-4 rounded-xl flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
          <p className="text-red-400 text-sm font-medium">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="text" name="name" required className="input-field" placeholder="Full Name" onChange={handleChange} />
        <input type="email" name="email" required className="input-field" placeholder="Email Address" onChange={handleChange} />
        <input type="password" name="password" required className="input-field" placeholder="Password" onChange={handleChange} />

        <div className="grid grid-cols-2 gap-4">
          <select name="role" className="input-field appearance-none" onChange={handleChange} value={formData.role}>
            <option value="user" className="bg-[#0f172a]">User</option>
            <option value="repairer" className="bg-[#0f172a]">Repairer</option>
            <option value="admin" className="bg-[#0f172a]">Admin</option>
          </select>
          <input type="text" name="region" className="input-field" placeholder="Region" onChange={handleChange} />
        </div>

        <button type="submit" disabled={isLoading} className="w-full btn-primary py-4 text-lg mt-2">
          {isLoading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
        </button>
      </form>

      <div className="text-center pt-4">
        <p className="text-slate-500 text-sm">
          Already have an account? <button onClick={() => setActiveTab('login')} className="text-orange-500 font-bold hover:underline">Sign In</button>
        </p>
      </div>
    </div>
  );
};



export default Auth;
