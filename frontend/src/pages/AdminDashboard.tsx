import { useEffect, useState } from 'react';
import api from '../services/api';
import { MapPin, AlertCircle, CheckCircle, Clock, Map, User } from 'lucide-react';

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
    name: string;
  };
  createdAt: string;
}

const AdminDashboard = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const res = await api.get('/complaints');
      setComplaints(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'Accepted': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'Assigned': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'Repair Started': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'Repaired': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      default: return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  const openMap = (lat: number, lng: number) => {
    window.open(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`, '_blank');
  };

  if (loading) return <div className="flex justify-center py-20 min-h-screen bg-[#0a0f1a]"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div></div>;

  return (
    <div className="bg-[#0a0f1a] min-h-screen p-2 md:p-6 pb-20">
      <div className="mb-8 pl-4">
        <h1 className="text-3xl font-bold text-white font-mono tracking-tight">Admin Dashboard</h1>
        <p className="text-slate-400 mt-2">Overview of all track complaints and their current status.</p>
      </div>

      <div className="bg-[#151c2c] rounded-2xl shadow-2xl shadow-orange-900/5 border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-800">
            <thead className="bg-[#0f172a]">
              <tr>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Issue</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">AI Detection / Info</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Location</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Status & Assignee</th>
                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Reported</th>
              </tr>
            </thead>
            <tbody className="bg-[#151c2c] divide-y divide-slate-800/80">
              {complaints.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-slate-500">
                    No complaints found.
                  </td>
                </tr>
              ) : (
                complaints.map((c) => (
                  <tr key={c._id} className="hover:bg-[#1e293b]/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-14 w-14 flex-shrink-0">
                          <img className="h-14 w-14 rounded-lg object-cover border border-slate-700 shadow-md" src={`http://127.0.0.1:5000${c.imageUrl}`} alt="" />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-normal min-w-[200px]">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-white">{c.title || c.damageType}</span>
                        {c.description && <span className="text-xs text-slate-400 mt-1 line-clamp-2">{c.description}</span>}
                        {c.name && <span className="text-xs text-blue-400 mt-1 block">By: {c.name}</span>}
                        {c.confidence > 0 && <span className="text-xs text-orange-400 mt-1">Confidence: {(c.confidence * 100).toFixed(0)}%</span>}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-normal min-w-[250px]">
                      <div className="flex flex-col gap-2">
                        {c.currentLocation?.latitude && c.currentLocation?.longitude && (
                          <button 
                            onClick={() => openMap(c.currentLocation!.latitude!, c.currentLocation!.longitude!)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-orange-400 bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/20 rounded-md transition-colors w-fit"
                          >
                            <Map className="w-4 h-4" />
                            View on GPS Map
                          </button>
                        )}
                        {c.manualLocationText && (
                          <p className="text-xs text-slate-300">
                            <strong>Text:</strong> {c.manualLocationText}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col gap-2 items-start">
                        <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${getStatusColor(c.status)} capitalize`}>
                          {c.status}
                        </span>
                        {c.assignedRepairer && (
                          <span className="text-xs text-emerald-400 flex items-center gap-1">
                            <CheckCircle className="w-3 h-3 text-emerald-500" />
                            {c.assignedRepairer.name}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-slate-500" />
                        {new Date(c.createdAt).toLocaleDateString()}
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
  );
};

export default AdminDashboard;
