import { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Train, MapPin, Upload, AlertCircle, CheckCircle2 } from 'lucide-react';
import axios from 'axios';
import api from '../services/api';

const Auth = () => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<'login' | 'register' | 'raise_query'>('login');
  
  // Set tab based on URL path when mounting
  useEffect(() => {
    if (location.pathname === '/register') setActiveTab('register');
    else if (location.pathname === '/raise-query') setActiveTab('raise_query');
    else setActiveTab('login');
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-[#0a0f1a] flex flex-col items-center justify-center p-4 py-12">
      <div className="mb-6 flex flex-col items-center">
        <div className="bg-[#1a1512] p-4 rounded-2xl mb-4 shadow-lg shadow-orange-900/20">
          <Train className="h-10 w-10 text-orange-500" />
        </div>
        <h2 className="text-3xl font-bold text-center text-white tracking-wide mb-2 font-mono">RailGuard AI</h2>
        <p className="text-center text-slate-400 text-sm">Railway Track Monitoring System</p>
      </div>

      <div className="max-w-xl w-full bg-[#151c2c] rounded-2xl shadow-2xl overflow-hidden border border-slate-800">
        
        {/* TABS */}
        <div className="flex border-b border-slate-800">
          <button
            onClick={() => setActiveTab('login')}
            className={`flex-1 py-4 text-center font-medium transition-colors ${
              activeTab === 'login' ? 'text-orange-500 border-b-2 border-orange-500 bg-[#1a2336]' : 'text-slate-400 hover:text-white hover:bg-[#1a2336]'
            }`}
          >
            Login
          </button>
          <button
            onClick={() => setActiveTab('register')}
            className={`flex-1 py-4 text-center font-medium transition-colors ${
              activeTab === 'register' ? 'text-orange-500 border-b-2 border-orange-500 bg-[#1a2336]' : 'text-slate-400 hover:text-white hover:bg-[#1a2336]'
            }`}
          >
            Register
          </button>
          <button
            onClick={() => setActiveTab('raise_query')}
            className={`flex-1 py-4 text-center font-medium transition-colors ${
              activeTab === 'raise_query' ? 'text-orange-500 border-b-2 border-orange-500 bg-[#1a2336]' : 'text-slate-400 hover:text-white hover:bg-[#1a2336]'
            }`}
          >
            Raise Query
          </button>
        </div>

        <div className="px-8 py-8">
          {activeTab === 'login' && <LoginForm />}
          {activeTab === 'register' && <RegisterForm />}
          {activeTab === 'raise_query' && <RaiseQueryForm />}
        </div>
      </div>
    </div>
  );
};

// -----------------------------------------------------
// LOGIN FORM
// -----------------------------------------------------
const LoginForm = () => {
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

  const handleDemo = (role: 'admin' | 'repairer') => {
    setEmail(role === 'admin' ? 'admin@railway.com' : 'john@railway.com');
    setPassword(role === 'admin' ? 'admin123' : 'john123');
  }

  return (
    <>
      {error && (
        <div className="bg-red-500/10 border border-red-500/50 p-4 mb-6 rounded-lg text-center">
          <p className="text-red-400 text-sm font-medium">{error}</p>
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <input type="email" required className="w-full px-4 py-3.5 rounded-lg border border-slate-700 bg-[#0f172a] text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-all placeholder-slate-500" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <input type="password" required className="w-full px-4 py-3.5 rounded-lg border border-slate-700 bg-[#0f172a] text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-all placeholder-slate-500" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button type="submit" className="w-full bg-orange-500 text-black font-bold text-lg py-3.5 px-4 rounded-lg hover:bg-orange-600 focus:ring-4 focus:ring-orange-500/30 transition-all shadow-lg mt-2">
          Sign In
        </button>
      </form>
      
      <div className="mt-8 border-t border-slate-800 pt-6">
        <p className="text-sm text-slate-500 mb-3">Demo Accounts:</p>
        <div className="flex gap-4">
          <button onClick={() => handleDemo('admin')} className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded transition">Admin</button>
          <button onClick={() => handleDemo('repairer')} className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded transition">Repairer</button>
        </div>
      </div>
    </>
  );
};

// -----------------------------------------------------
// REGISTER FORM
// -----------------------------------------------------
const RegisterForm = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'repairer', region: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setFormData({ ...formData, [e.target.name]: e.target.value });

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
    <>
      {error && (
        <div className="bg-red-500/10 border border-red-500/50 p-4 mb-6 rounded-lg text-center">
          <p className="text-red-400 text-sm font-medium">{error}</p>
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <input type="text" name="name" required className="w-full px-4 py-3.5 rounded-lg border border-slate-700 bg-[#0f172a] text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-all placeholder-slate-500" placeholder="Full Name" onChange={handleChange} />
        </div>
        <div>
          <input type="email" name="email" required className="w-full px-4 py-3.5 rounded-lg border border-slate-700 bg-[#0f172a] text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-all placeholder-slate-500" placeholder="Email Address" onChange={handleChange} />
        </div>
        <div>
          <input type="password" name="password" required className="w-full px-4 py-3.5 rounded-lg border border-slate-700 bg-[#0f172a] text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-all placeholder-slate-500" placeholder="Password" onChange={handleChange} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <select name="role" className="w-full px-4 py-3.5 rounded-lg border border-slate-700 bg-[#0f172a] text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-all bg-none" onChange={handleChange} value={formData.role}>
              <option value="repairer">Repairer</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div>
            <input type="text" name="region" className="w-full px-4 py-3.5 rounded-lg border border-slate-700 bg-[#0f172a] text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-all placeholder-slate-500" placeholder="Region (optional)" onChange={handleChange} />
          </div>
        </div>
        <button type="submit" className="w-full bg-orange-500 text-black font-bold text-lg py-3.5 px-4 rounded-lg hover:bg-orange-600 focus:ring-4 focus:ring-orange-500/30 transition-all shadow-lg mt-4">
          Sign Up
        </button>
      </form>
    </>
  );
};

// -----------------------------------------------------
// RAISE QUERY FORM
// -----------------------------------------------------
const RaiseQueryForm = () => {
  const [formData, setFormData] = useState({
    name: '', phone: '', email: '', title: '', description: '', manualLocationText: ''
  });
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const getLocation = () => {
    setLoadingLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setLoadingLocation(false);
        },
        (err) => {
          console.error(err);
          setError('Failed to get location. Please allow location access or type it manually.');
          setLoadingLocation(false);
        }
      );
    } else {
      setError('Geolocation not supported by this browser.');
      setLoadingLocation(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile) {
      setError('Please upload an image of the issue.');
      return;
    }
    if (!location && !formData.manualLocationText) {
      setError('Please provide either GPS location or exact text location.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    
    try {
      // 1. Call AI service for prediction
      const aiForm = new FormData();
      aiForm.append('image', imageFile);
      
      const aiResponse = await axios.post('http://localhost:8000/predict', aiForm, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (aiResponse.data.status === 'Not Relevant') {
        setError('Upload Rejected: No valid railway track detected in the image.');
        setIsSubmitting(false);
        return;
      }

      if (aiResponse.data.status === 'Error') {
        setError(`AI Service Error: ${aiResponse.data.message}`);
        setIsSubmitting(false);
        return;
      }

      // If relevant, extract AI data
      let primaryDamage = 'Track Issue Detected';
      let primaryConf = 0.0;
      
      if (aiResponse.data.detected_classes && aiResponse.data.detected_classes.length > 0) {
        // Take the highest confidence class
        const confScores = aiResponse.data.confidence_scores;
        const maxIndex = confScores.indexOf(Math.max(...confScores));
        primaryDamage = aiResponse.data.detected_classes[maxIndex];
        primaryConf = aiResponse.data.confidence_scores[maxIndex];
      }

      // 2. Submit to Node.js backend
      const data = new FormData();
      data.append('image', imageFile);
      data.append('name', formData.name);
      data.append('phone', formData.phone);
      data.append('email', formData.email);
      data.append('title', formData.title);
      data.append('description', formData.description);
      data.append('manualLocationText', formData.manualLocationText);
      data.append('damageType', primaryDamage);
      data.append('confidence', primaryConf.toString());
      
      if (location) {
        data.append('latitude', location.lat.toString());
        data.append('longitude', location.lng.toString());
        data.append('googleMapsLink', `https://www.google.com/maps?q=${location.lat},${location.lng}`);
      }

      await api.post('/complaints', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setSuccess(true);
      // Optional: reset form
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit complaint');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="text-center py-8">
        <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-white mb-2">Complaint Submitted</h3>
        <p className="text-slate-400 mb-6">Your complaint has been raised successfully. We will look into it shortly.</p>
        <button onClick={() => window.location.reload()} className="text-orange-500 font-medium hover:text-orange-400">
          Submit Another Query
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="bg-red-500/10 border border-red-500/50 p-4 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-red-400 text-sm font-medium">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <input type="text" name="name" required className="w-full px-4 py-3 rounded-lg border border-slate-700 bg-[#0f172a] text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none placeholder-slate-500" placeholder="Full Name *" onChange={handleChange} value={formData.name} />
        <input type="tel" name="phone" required className="w-full px-4 py-3 rounded-lg border border-slate-700 bg-[#0f172a] text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none placeholder-slate-500" placeholder="Phone Number *" onChange={handleChange} value={formData.phone} />
      </div>
      
      <input type="email" name="email" className="w-full px-4 py-3 rounded-lg border border-slate-700 bg-[#0f172a] text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none placeholder-slate-500" placeholder="Email (Optional)" onChange={handleChange} value={formData.email} />
      
      <input type="text" name="title" required className="w-full px-4 py-3 rounded-lg border border-slate-700 bg-[#0f172a] text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none placeholder-slate-500" placeholder="Issue Title *" onChange={handleChange} value={formData.title} />
      
      <textarea name="description" required rows={3} className="w-full px-4 py-3 rounded-lg border border-slate-700 bg-[#0f172a] text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none placeholder-slate-500 resize-none" placeholder="Describe the issue in detail... *" onChange={handleChange} value={formData.description} />

      <div className="space-y-4 border border-slate-800 p-4 rounded-xl bg-[#0f172a]/50">
        <h4 className="text-white font-medium mb-2 flex items-center gap-2"><MapPin className="w-4 h-4 text-orange-500" /> Location Details</h4>
        
        <button type="button" onClick={getLocation} className="w-full bg-slate-800 hover:bg-slate-700 text-white py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors border border-slate-700">
          <MapPin className="w-4 h-4" />
          {loadingLocation ? 'Detecting...' : location ? 'Location Captured ✓' : 'Auto-detect Current Location'}
        </button>

        <p className="text-center text-xs text-slate-500">AND / OR</p>

        <input type="text" name="manualLocationText" className="w-full px-4 py-3 rounded-lg border border-slate-700 bg-[#0f172a] text-white focus:border-orange-500 outline-none placeholder-slate-500 placeholder:text-sm" placeholder="Exact Location / Landmark / Track Area (e.g. Near platform 2)" onChange={handleChange} value={formData.manualLocationText} />
      </div>

      <div className="border border-dashed border-slate-700 rounded-xl p-6 flex flex-col items-center justify-center bg-[#0f172a]/30 relative hover:bg-[#0f172a] hover:border-orange-500/50 transition-colors cursor-pointer" onClick={() => document.getElementById('imageUpload')?.click()}>
        {previewUrl ? (
          <img src={previewUrl} alt="Preview" className="h-32 object-contain rounded" />
        ) : (
          <>
            <Upload className="w-8 h-8 text-orange-500 mb-2" />
            <p className="text-slate-400 font-medium">Upload Track Image *</p>
            <p className="text-xs text-slate-500 mt-1">Click to select photo</p>
          </>
        )}
        <input id="imageUpload" type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
      </div>

      <button type="submit" disabled={isSubmitting} className="w-full bg-orange-500 text-black font-bold text-lg py-3.5 px-4 rounded-lg hover:bg-orange-600 focus:ring-4 focus:ring-orange-500/30 transition-all shadow-lg mt-4 disabled:opacity-70 disabled:cursor-not-allowed">
        {isSubmitting ? 'Submitting...' : 'Submit Complaint'}
      </button>
    </form>
  );
};

export default Auth;
