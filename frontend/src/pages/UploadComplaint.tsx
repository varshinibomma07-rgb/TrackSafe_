import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import axios from 'axios';
import {
  Upload,
  MapPin,
  Loader2,
  ShieldAlert,
  CheckCircle2,
  ArrowLeft,
  Info,
  Zap
} from 'lucide-react';
import toast from 'react-hot-toast';

const UploadComplaint = () => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [manualLoc, setManualLoc] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loadingLoc, setLoadingLoc] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setResult(null);
      setError('');

      // Trigger AI Analysis immediately
      setIsAnalyzing(true);
      try {
        const aiForm = new FormData();
        aiForm.append('image', selectedFile);

        const aiResponse = await axios.post('http://localhost:8000/predict', aiForm);
        const data = aiResponse.data;

        if (data.status === 'Irrelevant') {
          setError(data.message || 'Irrelevant image. Please upload a valid railway track image.');
          setResult(null);
        } else if (data.status === 'No Defect') {
          setError(data.message || 'No defect detected in the uploaded image.');
          setResult(null);
        } else if (data.status === 'Relevant') {
          const classes = data.detected_classes || [];
          const scores = data.confidence_scores || [];

          if (classes.length === 0) {
            setResult(null);
            setError('No defect detected in the uploaded image.');
          } else {
            const maxIndex = scores.indexOf(Math.max(...scores));
            const type = classes[maxIndex];
            const conf = scores[maxIndex];
            const danger = data.risk_level || getDangerLevel(conf);

            setResult({
              damage: type,
              confidence: conf,
              danger: danger,
              output_image_path: data.output_image_path
            });
            setError('');
          }
        } else {
          setError(data.message || 'Unexpected response from AI service.');
        }
      } catch (err: any) {
        setError('AI Analysis failed. Ensure backend is running.');
      } finally {
        setIsAnalyzing(false);
      }
    }
  };

  const getDangerLevel = (confidence: number) => {
    if (confidence > 0.70) return 'High';
    if (confidence > 0.30) return 'Medium';
    return 'Low';
  };

  const getLocation = () => {
    setLoadingLoc(true);
    setError('');

    if (!navigator.geolocation) {
      toast.error('Geolocation not supported');
      setLoadingLoc(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
        setLoadingLoc(false);
        toast.success('Location captured');
      },
      (err) => {
        toast.error('Ensure location permissions are granted.');
        setLoadingLoc(false);
      }
    );
  };

  // ✅ ONLY FIX: renamed function (no other changes)
  const getDangerLevelByType = (type: string) => {
    const high = ['Crack', 'Human', 'Broken Rail', 'Missing Bolt'];
    const medium = ['Obstacle', 'Vegetation', 'Rust'];
    if (high.some(h => type.includes(h))) return 'High';
    if (medium.some(m => type.includes(m))) return 'Medium';
    return 'Low';
  };

  const handleSubmit = async () => {
    if (!file || !title) {
      toast.error('Complete all required fields');
      return;
    }

    if (!location && !manualLoc.trim()) {
      toast.error('Please provide location (GPS or manual)');
      return;
    }

    if (error) {
      toast.error(error);
      return;
    }

    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('title', title);
      formData.append('description', description);
      if (location) {
        formData.append('latitude', location.lat.toString());
        formData.append('longitude', location.lng.toString());
        formData.append('googleMapsLink', `https://www.google.com/maps?q=${location.lat},${location.lng}`);
      }
      formData.append('manualLocationText', manualLoc);

      if (result) {
        formData.append('damageType', result.damage);
        formData.append('confidence', result.confidence.toString());
        formData.append('riskLevel', result.danger);
      } else {
        formData.append('damageType', 'Unknown Defect');
        formData.append('confidence', '1');
        formData.append('riskLevel', 'Low');
      }

      await api.post('/complaints', formData);

      toast.success('Complaint submitted successfully');
      setTimeout(() => navigate('/'), 2000);

    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Submission failed');
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 hover:text-white mb-8 transition-colors group">
        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        <span className="font-bold text-sm tracking-widest uppercase">Go Back</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
        {/* Left: Branding/Context */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-orange-500/10 p-3 rounded-2xl border border-orange-500/20 w-fit">
            <ShieldAlert className="w-8 h-8 text-orange-500" />
          </div>
          <div>
            <h1 className="text-4xl font-black text-white tracking-tighter uppercase mb-4 leading-none">
              REPORT <br />
              <span className="text-orange-500">HAZARD.</span>
            </h1>
            <p className="text-slate-400 font-medium leading-relaxed">
              Every report helps prevent catastrophes. Our AI will analyze your photo instantly to prioritize maintenance.
            </p>
          </div>

          <div className="bg-blue-500/5 border border-blue-500/10 p-4 rounded-2xl flex gap-4">
            <Info className="text-blue-500 shrink-0 w-5 h-5" />
            <p className="text-xs text-blue-400/80 leading-relaxed font-medium">
              Ensure the photo is clear and well-lit. AI works best with directly visible track surfaces.
            </p>
          </div>
        </div>

        {/* Right: Form */}
        <div className="lg:col-span-3 space-y-8">
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 p-5 rounded-[1.5rem] flex items-start gap-4 shadow-2xl">
              <ShieldAlert className="w-6 h-6 text-red-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-red-500 font-bold uppercase text-xs tracking-widest mb-1">Upload Error</h4>
                <p className="text-red-400 text-sm font-medium">{error}</p>
              </div>
            </div>
          )}

          <div className="glass-card rounded-[2.5rem] p-8 md:p-10 border border-slate-800 space-y-8 shadow-2xl">
            {/* Upload Area */}
            <div className="space-y-4">
              <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Step 1: Track Evidence</label>
              <div
                className="group relative h-64 border-2 border-dashed border-slate-800 hover:border-orange-500/50 rounded-[2rem] overflow-hidden flex flex-col items-center justify-center bg-[#0a0f1a]/50 transition-all cursor-pointer"
                onClick={() => document.getElementById('file-upload')?.click()}
              >
                {preview ? (
                  <img src={preview} alt="Preview" className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-50 transition-all duration-500" />
                ) : null}

                <div className="relative z-10 flex flex-col items-center text-center px-6">
                  <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl mb-4 group-hover:scale-110 transition-transform">
                    <Upload className="h-8 w-8 text-orange-500" />
                  </div>
                  <p className="font-bold text-white mb-1">{preview ? 'REPLACE FOOTAGE' : 'CHOOSE PHOTOGRAPH'}</p>
                  <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Max file size: 5MB</p>
                </div>
                <input id="file-upload" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
              </div>
            </div>

            {/* Inputs */}
            <div className="space-y-6">
              <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Step 2: Incident Details</label>
              <div className="space-y-4">
                <input type="text" placeholder="Issue Title *" className="input-field h-14" value={title} onChange={(e) => setTitle(e.target.value)} />
                <textarea rows={4} placeholder="Detailed description..." className="input-field py-4 resize-none" value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
            </div>

            {/* Location */}
            <div className="space-y-4">
              <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Step 3: Geolocation</label>
              <div className="space-y-3">
                <button 
                  onClick={getLocation} 
                  className={`w-full flex items-center justify-center gap-2 h-14 rounded-2xl font-black text-xs uppercase tracking-widest transition-all border ${
                    location 
                      ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
                      : 'bg-orange-500 text-white border-orange-500 shadow-lg shadow-orange-500/20 hover:scale-[1.02]'
                  }`}
                >
                  <MapPin size={18} />
                  {loadingLoc ? 'Capturing...' : location ? 'Location Secured' : 'Use GPS Tracking'}
                </button>
                
                <div className="relative">
                  <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="w-full border-t border-slate-800"></div>
                  </div>
                  <div className="relative flex justify-center text-[10px] uppercase font-black tracking-widest">
                    <span className="bg-[#0a0f1a] px-4 text-slate-500 italic">OR ENTER MANUALLY</span>
                  </div>
                </div>

                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                  <input 
                    type="text" 
                    placeholder="Enter location (e.g., Station name, Track ID, Area...)" 
                    className="input-field pl-12 h-14" 
                    value={manualLoc} 
                    onChange={(e) => setManualLoc(e.target.value)} 
                  />
                </div>
              </div>
            </div>

            {/* Submit */}
            <button onClick={handleSubmit} className="btn-primary w-full">
              {isAnalyzing ? 'Analyzing...' : 'Submit'}
            </button>

            {/* AI Result */}
            {result && (
              <div>
                <h3>{result.damage}</h3>
                <p>{(result.confidence * 100).toFixed(1)}%</p>
                <p>{result.danger} Risk</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadComplaint;