import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import axios from 'axios';
import { Upload, MapPin, Loader2, AlertTriangle, CheckCircle } from 'lucide-react';

const UploadComplaint = () => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [manualLoc, setManualLoc] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loadingLoc, setLoadingLoc] = useState(false);
  
  // Fake AI status
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  const getLocation = () => {
    setLoadingLoc(true);
    setError('');
    
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      setLoadingLoc(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setLoadingLoc(false);
      },
      (err) => {
        setError('Unable to retrieve your location. Please ensure location permissions are granted.');
        setLoadingLoc(false);
      }
    );
  };

  const handleSubmit = async () => {
    if (!file || (!location && !manualLoc) || !title || !description) {
      setError('Please fill all required fields and provide a location context.');
      return;
    }

    setIsAnalyzing(true);
    setError('');

    try {
      // 1. Call AI service for prediction
      const aiForm = new FormData();
      aiForm.append('image', file);
      
      const aiResponse = await axios.post('http://localhost:8000/predict', aiForm, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (aiResponse.data.status === 'Not Relevant') {
        setError('Upload Rejected: No valid railway track detected in the image.');
        setIsAnalyzing(false);
        return;
      }

      if (aiResponse.data.status === 'Error') {
        setError(`AI Service Error: ${aiResponse.data.message}`);
        setIsAnalyzing(false);
        return;
      }
      
      let primaryDamage = 'Track Issue Detected';
      let primaryConf = 0.0;
      
      if (aiResponse.data.detected_classes && aiResponse.data.detected_classes.length > 0) {
        // Take the highest confidence class
        const confScores = aiResponse.data.confidence_scores;
        const maxIndex = confScores.indexOf(Math.max(...confScores));
        primaryDamage = aiResponse.data.detected_classes[maxIndex];
        primaryConf = aiResponse.data.confidence_scores[maxIndex];
      }

     setResult({
  damage: primaryDamage,
  confidence: primaryConf,
  output_image_path: aiResponse.data.output_image_path
});

      // Wait 1s to let user see result
      setTimeout(async () => {
        // 2. Upload to complaints DB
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
        formData.append('damageType', primaryDamage);
        formData.append('confidence', primaryConf.toString());

        await api.post('/complaints', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });

        alert('Complaint submitted successfully!');
        navigate('/'); // Go back to dashboard
      }, 1500);

    } catch (err: any) {
      setError(err.response?.data?.message || 'Backend connection failed');
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 font-mono">Report Track Issue</h1>
        <p className="text-slate-400">Upload a clear photo of the suspected track damage for AI analysis.</p>
      </div>

      {error && (
        <div className="bg-red-500/10 text-red-400 p-4 rounded-xl flex flex-row items-center gap-3 mb-6 border border-red-500/20 shadow-sm">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      <div className="bg-[#151c2c] rounded-3xl shadow-xl border border-slate-800 overflow-hidden pb-8">
        {/* Upload Area */}
        <div className="p-8 pb-4">
          <label className="block text-sm font-semibold text-white mb-3">Track Image</label>
          <div className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-2xl transition-colors
            ${preview ? 'border-orange-500/50 bg-orange-500/10' : 'border-slate-700 hover:border-slate-500 bg-[#0a0f1a]'}
          `}>
            <div className="space-y-1 text-center">
              {preview ? (
                <div className="flex flex-col items-center">
                  <img src={preview} alt="Preview" className="h-48 rounded-xl object-contain mb-4 border border-slate-700 shadow-md" />
                  <div className="text-sm text-orange-400 font-medium cursor-pointer hover:text-orange-300 relative transition-colors">
                    <span>Change Image</span>
                    <input id="file-upload" name="file-upload" type="file" accept="image/*" className="sr-only" onChange={handleFileChange} />
                  </div>
                </div>
              ) : (
                <>
                  <Upload className="mx-auto h-12 w-12 text-slate-500 mb-4" />
                  <div className="flex text-sm text-slate-400 justify-center">
                    <label
                      htmlFor="file-upload"
                      className="relative cursor-pointer rounded-md font-medium text-orange-500 hover:text-orange-400 focus-within:outline-none px-2 py-1 transition-colors"
                    >
                      <span>Upload a file</span>
                      <input id="file-upload" name="file-upload" type="file" accept="image/*" className="sr-only" onChange={handleFileChange} />
                    </label>
                    <p className="pl-1 pt-1">or drag and drop</p>
                  </div>
                  <p className="text-xs text-slate-500">PNG, JPG, GIF up to 5MB</p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Issue Details Area */}
        <div className="px-8 py-4">
          <label className="block text-sm font-semibold text-white mb-3">Issue Details</label>
          <div className="space-y-4">
            <input 
              type="text" 
              placeholder="Issue Title (e.g. Cracked track piece) *" 
              className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-[#0a0f1a] text-white focus:border-orange-500 outline-none placeholder-slate-500 text-sm"
              value={title}
              onChange={(e) => setTitle(e.target.value)} 
            />
            <textarea 
              rows={3} 
              placeholder="Describe the issue in detail... *" 
              className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-[#0a0f1a] text-white focus:border-orange-500 outline-none placeholder-slate-500 text-sm resize-none"
              value={description}
              onChange={(e) => setDescription(e.target.value)} 
            />
          </div>
        </div>

        {/* Location Area */}
        <div className="px-8 py-4">
          <label className="block text-sm font-semibold text-white mb-3">Location Context</label>
          
          <div className="space-y-4">
            <div className="bg-[#0a0f1a] border border-slate-700 p-4 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${location ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'}`}>
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-medium text-white text-sm">GPS Coordinates</p>
                  <p className="text-slate-400 text-xs mt-0.5 font-mono">
                    {location 
                      ? `${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}` 
                      : 'Not captured yet'}
                  </p>
                </div>
              </div>
              
              <button 
                onClick={getLocation}
                disabled={loadingLoc}
                className="px-4 py-2 border border-slate-600 rounded-lg text-sm font-medium bg-[#1e293b] hover:bg-[#2a364a] text-slate-200 transition-colors"
              >
                {loadingLoc ? 'Locating...' : (location ? 'Update Loc' : 'Get Location')}
              </button>
            </div>
            
            <input 
              type="text" 
              placeholder="Manual Text Location (e.g. Near platform 2)" 
              className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-[#0a0f1a] text-white focus:border-orange-500 outline-none placeholder-slate-500 text-sm"
              value={manualLoc}
              onChange={(e) => setManualLoc(e.target.value)} 
            />
          </div>
        </div>

        {/* Action Button */}
        <div className="px-8 pt-4">
          <button
            onClick={handleSubmit}
            disabled={!file || (!location && !manualLoc) || !title || !description || isAnalyzing}
            className={`w-full flex items-center justify-center gap-2 font-bold py-3.5 px-4 text-lg rounded-xl transition-all shadow-md
              ${(!file || (!location && !manualLoc) || !title || !description || isAnalyzing) 
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                : 'bg-orange-500 text-black hover:bg-orange-600 hover:shadow-orange-900/40 focus:ring-4 focus:ring-orange-500/30'
              }
            `}
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="animate-spin w-5 h-5" />
                Analyzing with AI...
              </>
            ) : (
              'Submit for Analysis'
            )}
          </button>
        </div>

        {/* Fake AI Result Box */}
       {result && (
  <div className="px-8 mt-6">
    <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-5 flex flex-col gap-4 shadow-inner">
      
      <div className="flex items-start gap-4">
        <CheckCircle className="w-6 h-6 text-emerald-400 flex-shrink-0 mt-0.5" />
        <div>
          <h4 className="text-emerald-300 font-bold tracking-wide">Analysis Complete</h4>
          <p className="text-emerald-400/80 text-sm mt-1">
            Detected <span className="font-semibold">{result.damage}</span> with {(result.confidence * 100).toFixed(1)}% confidence.
          </p>
        </div>
      </div>

      {/* 🔥 ADD THIS */}
      {result.output_image_path && (
        <img
          src={`http://127.0.0.1:8000${result.output_image_path}`}
          className="rounded-xl border border-slate-700"
        />
      )}
    </div>
  </div>
)}
      </div>
    </div>
  );
};

export default UploadComplaint;
