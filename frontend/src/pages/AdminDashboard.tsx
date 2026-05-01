import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { 
  MapPin, 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  Map as MapIcon, 
  User, 
  Search, 
  Filter, 
  ChevronRight,
  TrendingUp,
  ShieldAlert,
  Menu
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import toast from 'react-hot-toast';

interface Complaint {
  _id: string;
  name?: string;
  phone?: string;
  email?: string;
  title?: string;
  description?: string;
  imageUrl: string;
  damageType: string;
  confidence: number;
  riskLevel?: string;
  status: string;
  currentLocation?: {
    latitude?: number;
    longitude?: number;
    googleMapsLink?: string;
  };
  manualLocationText?: string;
  assignedRepairer?: {
    _id: string;
    name: string;
  };
  submittedBy?: string;
  submittedByUserId?: string;
  repairProofUrl?: string;
  createdAt: string;
}

interface Repairer {
  _id: string;
  name: string;
  region?: string;
}

const AdminDashboard = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [repairers, setRepairers] = useState<Repairer[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [repairerFilter, setRepairerFilter] = useState('All');
  const [searchParams] = useSearchParams();
  const sidebarFilter = searchParams.get('filter')?.toLowerCase() || 'all';

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => {
        fetchData(false); // background fetch
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      const [compRes, repRes] = await Promise.all([
        api.get('/complaints'),
        api.get('/users/repairers')
      ]);
      setComplaints(compRes.data);
      setRepairers(repRes.data);
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || err.message || 'Failed to load admin dashboard');
    } finally {
      setLoading(false);
    }
  };

  const updateComplaintStatus = async (id: string, status: string, assignedRepairer?: string) => {
    try {
      await api.put(`/complaints/${id}/status`, { status, assignedRepairer });
      toast.success(`Complaint marked as ${status}`);
      fetchData();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'accepted': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'in_progress': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'completed': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      default: return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  const filteredComplaints = complaints.filter(c => {
    const matchesSearch = 
      (c.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.damageType || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.manualLocationText || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    const matchesRepairer = repairerFilter === 'All' || c.assignedRepairer?._id === repairerFilter;
    
    let matchesSidebar = true;
    if (sidebarFilter === 'pending') {
      matchesSidebar = c.status === 'pending';
    } else if (sidebarFilter === 'accepted') {
      matchesSidebar = c.status === 'accepted';
    } else if (sidebarFilter === 'in_progress' || sidebarFilter === 'repairing') {
      matchesSidebar = c.status === 'in_progress';
    } else if (sidebarFilter === 'completed' || sidebarFilter === 'success') {
      matchesSidebar = c.status === 'completed';
    }

    return matchesSearch && matchesStatus && matchesRepairer && matchesSidebar;
  });

  const stats = {
    total: complaints.length,
    pending: complaints.filter(c => c.status === 'pending').length,
    accepted: complaints.filter(c => c.status === 'accepted').length,
    inProgress: complaints.filter(c => c.status === 'in_progress').length,
    completed: complaints.filter(c => c.status === 'completed').length,
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-[#0a0f1a]">
      <div className="relative w-24 h-24">
        <div className="absolute inset-0 border-4 border-orange-500/20 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-t-orange-500 rounded-full animate-spin"></div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#0a0f1a]">
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      <main className="flex-1 lg:pl-0">
        {/* Header Section */}
        <div className="p-8 pb-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400"
              >
                <Menu size={20} />
              </button>
              <div>
                <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">Control Panel</h1>
                <p className="text-slate-500 font-medium">Real-time infrastructure health monitoring</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button 
                  onClick={() => window.open('/upload', '_blank')}
                  className="px-6 py-3 bg-orange-500/10 hover:bg-orange-500 text-orange-500 hover:text-white border border-orange-500/20 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all shadow-lg shadow-orange-500/10"
              >
                  Report New Issue
              </button>
            </div>

            {/* Quick Stats Overlay */}
            <div className="flex gap-4 overflow-x-auto pb-2 custom-scrollbar">
              {[
                { label: 'Total', value: stats.total, color: 'text-white' },
                { label: 'Pending', value: stats.pending, color: 'text-amber-500' },
                { label: 'Accepted', value: stats.accepted, color: 'text-blue-500' },
                { label: 'In Progress', value: stats.inProgress, color: 'text-purple-500' },
                { label: 'Completed', value: stats.completed, color: 'text-emerald-500' },
              ].map(s => (
                <div key={s.label} className="bg-slate-900/50 border border-slate-800/50 p-4 rounded-3xl min-w-[120px] flex flex-col items-center">
                  <span className={`text-2xl font-black ${s.color}`}>{s.value}</span>
                  <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest">{s.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-8 bg-slate-900/30 p-4 rounded-3xl border border-slate-800">
            <div className="relative lg:col-span-2">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
              <input 
                type="text" 
                placeholder="Search by location, defect, or reporter..." 
                className="input-field pl-12 h-14"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="relative">
                <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                <select 
                    className="input-field pl-10 h-14 appearance-none"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="All">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="accepted">Accepted</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                </select>
            </div>
            <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                <select 
                    className="input-field pl-10 h-14 appearance-none"
                    value={repairerFilter}
                    onChange={(e) => setRepairerFilter(e.target.value)}
                >
                    <option value="All">All Repairers</option>
                    {repairers.map(r => (
                        <option key={r._id} value={r._id}>{r.name}</option>
                    ))}
                </select>
            </div>
          </div>

          {/* Table / List View */}
          <div className="glass-card rounded-[2.5rem] overflow-hidden border border-slate-800 shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#0f172a] border-b border-slate-800">
                  <tr>
                    <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Issue / AI Report</th>
                    <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Location Details</th>
                    <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
                    <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {filteredComplaints.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-8 py-20 text-center text-slate-500 font-medium">
                        NO TICKETS MATCH YOUR CURRENT FILTERS.
                      </td>
                    </tr>
                  ) : (
                    filteredComplaints.map((c) => (
                      <tr key={c._id} className="hover:bg-slate-800/30 transition-colors group">
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-6">
                            <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-2xl border border-slate-700 shadow-lg">
                                <img className="h-full w-full object-cover transition-transform group-hover:scale-110 duration-500" src={`http://127.0.0.1:5000${c.imageUrl}`} alt="" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                                <span className="absolute bottom-2 left-2 text-[8px] font-black text-white uppercase bg-orange-500/80 px-1.5 py-0.5 rounded">
                                    {(c.confidence * 100).toFixed(0)}% CONF
                                </span>
                                {c.riskLevel && (
                                    <span className={`absolute top-2 left-2 text-[8px] font-black text-white uppercase px-1.5 py-0.5 rounded ${
                                        c.riskLevel === 'High' ? 'bg-red-500/80' : 
                                        c.riskLevel === 'Medium' ? 'bg-orange-500/80' : 'bg-emerald-500/80'
                                    }`}>
                                        {c.riskLevel} RISK
                                    </span>
                                )}
                            </div>
                            <div>
                                <h4 className="text-lg font-bold text-white mb-0.5">{c.title || c.damageType}</h4>
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">{new Date(c.createdAt).toLocaleDateString()}</span>
                                    <span className="text-[10px] text-orange-500/80 font-black uppercase tracking-widest">By: {c.submittedBy || c.name || 'Anonymous'}</span>
                                </div>
                                {c.description && (
                                    <p className="text-[10px] text-slate-400 mt-1 line-clamp-1 italic" title={c.description}>
                                        {c.description}
                                    </p>
                                )}
                                {c.repairProofUrl && (
                                    <a 
                                        href={`http://127.0.0.1:5000${c.repairProofUrl}`} 
                                        target="_blank" 
                                        rel="noreferrer"
                                        className="mt-2 inline-flex items-center gap-1.5 text-[10px] font-black text-emerald-500 uppercase bg-emerald-500/10 px-2 py-1 rounded-lg border border-emerald-500/20 hover:bg-emerald-500 hover:text-white transition-all"
                                    >
                                        <CheckCircle className="w-3 h-3" /> View Repair Proof
                                    </a>
                                )}
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="space-y-2">
                            {c.currentLocation?.latitude && (
                                <button 
                                    onClick={() => window.open(`https://www.google.com/maps?q=${c.currentLocation!.latitude},${c.currentLocation!.longitude}`, '_blank')}
                                    className="flex items-center gap-2 text-xs font-bold text-slate-300 hover:text-orange-400 transition-colors"
                                >
                                    <MapIcon className="w-3.5 h-3.5" /> GPS MAPPED
                                </button>
                            )}
                            {c.manualLocationText && (
                                <p className="text-xs text-slate-500 flex items-start gap-2 max-w-[200px]">
                                    <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-700" />
                                    <span className="truncate" title={c.manualLocationText}>{c.manualLocationText}</span>
                                </p>
                            )}
                          </div>
                        </td>
                        <td className="px-8 py-6 text-center">
                          <div className="flex flex-col items-center gap-2">
                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-xl shadow-black/20 ${getStatusColor(c.status)}`}>
                                {c.status === 'in_progress' ? 'IN PROGRESS' : c.status === 'completed' ? 'COMPLETED' : c.status.replace('_', ' ')}
                            </span>
                            {c.assignedRepairer && (
                                <div className="flex items-center gap-1.5 text-[10px] text-emerald-500 font-black uppercase tracking-widest">
                                    <ShieldAlert className="w-3 h-3" />
                                    {c.assignedRepairer.name}
                                </div>
                            )}
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-2">
                            {c.status === 'pending' && (
                                <select 
                                    className="bg-slate-900 border border-slate-800 text-[10px] font-bold text-white px-3 py-2.5 rounded-xl outline-none focus:border-orange-500 transition-all custom-scrollbar shrink-0"
                                    onChange={(e) => updateComplaintStatus(c._id, 'accepted', e.target.value)}
                                    defaultValue=""
                                >
                                    <option value="" disabled>Assign Repairer</option>
                                    {repairers.map(r => (
                                        <option key={r._id} value={r._id}>{r.name} ({r.region || 'Any'})</option>
                                    ))}
                                </select>
                            )}
                            {c.status === 'accepted' && (
                                <button 
                                    onClick={() => updateComplaintStatus(c._id, 'in_progress')}
                                    className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-black font-black text-[10px] rounded-xl transition-all shadow-lg shadow-blue-500/20 uppercase tracking-widest"
                                >
                                    Start Progress
                                </button>
                            )}
                            {c.status === 'in_progress' && (
                                <button 
                                    onClick={() => updateComplaintStatus(c._id, 'completed')}
                                    className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-black font-black text-[10px] rounded-xl transition-all shadow-lg shadow-emerald-500/20 uppercase tracking-widest"
                                >
                                    Mark Complete
                                </button>
                            )}
                            {c.status === 'completed' && (
                                <div className="text-[10px] font-black text-slate-600 uppercase tracking-widest border border-slate-800 px-4 py-2 rounded-xl">
                                    Resolved
                                </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

// Simple X icon for reject
const X = ({ size }: { size: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
);

export default AdminDashboard;
