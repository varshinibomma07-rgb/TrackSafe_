import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { 
  Map, 
  Zap, 
  CheckCircle, 
  Navigation, 
  Menu, 
  Search, 
  Filter, 
  Clock, 
  AlertTriangle,
  MapPin,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import toast from 'react-hot-toast';

interface Complaint {
  _id: string;
  name?: string;
  title?: string;
  description?: string;
  imageUrl: string;
  damageType: string;
  confidence: number;
  status: string;
  currentLocation?: {
    latitude?: number;
    longitude?: number;
  };
  manualLocationText?: string;
  assignedRepairer?: {
    _id: string;
    name: string;
  };
  createdAt: string;
}

const RepairerDashboard = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const filterParam = searchParams.get('filter') || 'All';

  useEffect(() => {
    fetchTasks();
  }, [filterParam]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      let res;
      if (filterParam === 'accepted' && user?.id) {
        res = await api.get(`/complaints/repairer/${user.id}/accepted`);
      } else {
        res = await api.get('/complaints');
      }
      setComplaints(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      await api.put(`/complaints/${id}/status`, { status });
      toast.success(`Task status: ${status}`);
      fetchTasks();
    } catch (err) {
      toast.error('Action failed');
    }
  };

  const handleProofUpload = async (id: string, file: File) => {
    try {
        const formData = new FormData();
        formData.append('image', file);
        await api.post(`/complaints/${id}/repair-proof`, formData);
        toast.success('Proof uploaded and task completed!');
        fetchTasks();
    } catch (err) {
        toast.error('Failed to upload proof');
    }
  };

  const openMap = (c: Complaint) => {
    if (c.currentLocation?.latitude && c.currentLocation.longitude) {
      window.open(`https://www.google.com/maps?q=${c.currentLocation.latitude},${c.currentLocation.longitude}`, '_blank');
    } else if (c.manualLocationText) {
      window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.manualLocationText)}`, '_blank');
    }
  };

  const filteredTasks = complaints.filter(c => {
    const matchesSearch = 
      (c.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.damageType || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.manualLocationText || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    // Filter logic:
    if (filterParam === 'pending') return c.status === 'pending' && matchesSearch;
    
    // For role-based actions, we check if assigned to current repairer
    const isAssignedToMe = c.assignedRepairer?._id === user?.id;

    if (filterParam === 'accepted') return c.status === 'accepted' && isAssignedToMe && matchesSearch;
    if (filterParam === 'in_progress') return c.status === 'in_progress' && isAssignedToMe && matchesSearch;
    if (filterParam === 'completed') return c.status === 'completed' && isAssignedToMe && matchesSearch;
    
    // Default Home view: Show all pending (available) OR already assigned to me (claimed)
    return (c.status === 'pending' || isAssignedToMe) && matchesSearch;
  });

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-[#0a0f1a]">
      <div className="w-12 h-12 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#0a0f1a]">
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      <main className="flex-1 p-6 lg:p-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-xl bg-slate-900 border border-slate-800">
              <Menu size={20} className="text-slate-400" />
            </button>
            <div>
              <h1 className="text-3xl font-black text-white tracking-tight uppercase italic">
                {filterParam === 'pending' ? 'Available Jobs' : 
                 filterParam === 'accepted' ? 'Accepted Tasks' :
                 filterParam === 'in_progress' ? 'In Progress' : 
                 filterParam === 'completed' ? 'Completed' : 'Field Operations'}
              </h1>
              <p className="text-slate-500 font-medium">Track safety maintenance workflow</p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
            <button 
                onClick={() => window.open('/upload', '_blank')}
                className="px-6 py-3 bg-orange-500/10 hover:bg-orange-500 text-orange-500 hover:text-white border border-orange-500/20 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all shadow-lg shadow-orange-500/10 whitespace-nowrap"
            >
                Report New Issue
            </button>
            <div className="relative w-full md:w-80">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
                <input 
                type="text" 
                placeholder="Search locations..." 
                className="input-field pl-12 h-12 text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
          </div>
        </div>

        {/* Dashboard Content */}
        {filteredTasks.length === 0 ? (
          <div className="bg-slate-900/40 border border-slate-800 p-20 rounded-[2.5rem] text-center">
            <div className="bg-slate-800/50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Zap className="text-slate-600 w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No Tasks Found</h3>
            <p className="text-slate-500 max-w-sm mx-auto">Either you're all caught up or there are no new reports in your region.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {filteredTasks.map(c => (
              <div key={c._id} className="glass-card rounded-[2rem] overflow-hidden flex flex-col group hover:border-orange-500/30 transition-all duration-500 shadow-2xl">
                {/* Image & Status Badge */}
                <div className="h-56 relative overflow-hidden">
                  <img src={`http://127.0.0.1:5000${c.imageUrl}`} alt="Track Issue" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0f1a] via-transparent to-transparent"></div>
                  <div className="absolute top-4 right-4">
                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border backdrop-blur-md shadow-2xl 
                      ${c.status === 'pending' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 
                        c.status === 'accepted' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                        c.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                        'bg-purple-500/10 text-purple-400 border-purple-500/20'}`}>
                      {c.status === 'in_progress' ? 'IN PROGRESS' : c.status === 'completed' ? 'COMPLETED' : c.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="absolute bottom-4 left-6">
                    <p className="text-xs font-black text-orange-500 uppercase tracking-tighter mb-1">Defect Detected</p>
                    <h3 className="text-2xl font-black text-white leading-none">{c.damageType}</h3>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 flex-1 flex flex-col">
                  {c.description && <p className="text-sm text-slate-400 mb-6 line-clamp-2 leading-relaxed italic">"{c.description}"</p>}
                  
                  <div className="space-y-4 mb-8">
                    <div className="flex items-start gap-3">
                      <div className="bg-slate-800 p-2 rounded-lg mt-0.5">
                        <MapPin className="text-slate-400 w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Location</p>
                        <p className="text-sm text-slate-200 font-bold truncate max-w-[200px]">{c.manualLocationText || 'GPS Coordinates Captured'}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="bg-slate-800 p-2 rounded-lg mt-0.5">
                        <Clock className="text-slate-400 w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Reported On</p>
                        <p className="text-sm text-slate-200 font-bold">{new Date(c.createdAt).toLocaleDateString()} at {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-auto pt-6 border-t border-slate-800 space-y-3">
                    <button 
                      onClick={() => openMap(c)}
                      className="w-full btn-secondary text-sm flex items-center justify-center gap-2 py-3 border-slate-800 bg-slate-900/50 hover:bg-slate-800"
                    >
                      <Navigation className="w-4 h-4" />
                      NAVIGATE TO SITE
                    </button>

                    {c.status === 'pending' && (
                      <button 
                        onClick={() => updateStatus(c._id, 'accepted')}
                        className="w-full btn-primary py-3 text-sm"
                      >
                        ACCEPT TASK
                      </button>
                    )}

                    {c.status === 'accepted' && (
                      <button 
                        onClick={() => updateStatus(c._id, 'in_progress')}
                        className="w-full btn-primary py-3 text-sm bg-blue-500 hover:bg-blue-600 border-blue-500/50 shadow-blue-500/20"
                      >
                        START WORK
                      </button>
                    )}

                    {c.status === 'in_progress' && (
                      <div className="space-y-3">
                        <input 
                            type="file" 
                            id={`proof-${c._id}`} 
                            className="hidden" 
                            accept="image/*"
                            onChange={(e) => e.target.files && handleProofUpload(c._id, e.target.files[0])}
                        />
                        <button 
                            onClick={() => document.getElementById(`proof-${c._id}`)?.click()}
                            className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black font-black text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/20"
                        >
                            <CheckCircle className="w-4 h-4" />
                            UPLOAD PROOF & RESOLVE
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default RepairerDashboard;
