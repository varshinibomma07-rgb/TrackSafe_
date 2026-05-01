import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Users, AlertCircle, TrendingUp, CheckCircle, Clock } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';
import toast from 'react-hot-toast';

interface Repairer {
  _id: string;
  name: string;
  email: string;
  region?: string;
  createdAt: string;
}

const RepairerManagement = () => {
  const [repairers, setRepairers] = useState<Repairer[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetchRepairers();
  }, []);

  const fetchRepairers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/users/repairers');
      setRepairers(res.data);
    } catch (err) {
      toast.error('Failed to fetch repairers data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
      
      <main className="flex-1 lg:pl-0 p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div>
            <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">Repairer Management</h1>
            <p className="text-slate-500 font-medium">Overview of active network repair personnel</p>
          </div>
        </div>

        {loading ? (
            <div className="flex justify-center p-20">
                <div className="w-10 h-10 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin"></div>
            </div>
        ) : repairers.length === 0 ? (
          <div className="bg-slate-900/40 border border-slate-800 p-20 rounded-[2.5rem] text-center max-w-2xl mx-auto mt-10">
            <Users className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No Repairers Found</h3>
            <p className="text-slate-500">There are currently no repairers registered in the system framework.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {repairers.map(r => (
              <div key={r._id} className="glass-card p-6 rounded-[2rem] flex flex-col hover:border-orange-500/30 transition-all group">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h3 className="text-xl font-black text-white capitalize">{r.name}</h3>
                        <p className="text-sm text-slate-400">{r.email}</p>
                    </div>
                    <div className="bg-orange-500/10 p-2 rounded-xl">
                        <Users className="w-5 h-5 text-orange-500" />
                    </div>
                </div>

                <div className="space-y-4 mb-6 flex-1">
                    <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700/50 flex justify-between items-center">
                        <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">Region</span>
                        <span className="text-sm text-white font-medium">{r.region || 'Unassigned District'}</span>
                    </div>
                    <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700/50 flex justify-between items-center">
                        <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">Joined</span>
                        <span className="text-sm text-white font-medium">{new Date(r.createdAt).toLocaleDateString()}</span>
                    </div>
                </div>

                {/* Mock Assignments / Progress if backend doesn't aggregate it */}
                <div className="grid grid-cols-2 gap-3 pt-6 border-t border-slate-800/80">
                    <div className="bg-blue-500/10 p-3 flex flex-col items-center justify-center rounded-xl border border-blue-500/20">
                        <Clock className="w-4 h-4 text-blue-400 mb-1" />
                        <span className="text-lg font-black text-white">Active</span>
                        <span className="text-[9px] text-slate-500 uppercase font-black">Tasks</span>
                    </div>
                    <div className="bg-emerald-500/10 p-3 flex flex-col items-center justify-center rounded-xl border border-emerald-500/20">
                        <CheckCircle className="w-4 h-4 text-emerald-400 mb-1" />
                        <span className="text-lg font-black text-white">Metrics</span>
                        <span className="text-[9px] text-slate-500 uppercase font-black">Tracked</span>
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

export default RepairerManagement;
