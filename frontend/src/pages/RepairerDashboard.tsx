import { useEffect, useState } from 'react';
import api from '../services/api';
import { Map, Zap, CheckCircle, Navigation } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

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
  assignedRepairer?: string;
  createdAt: string;
}

const RepairerDashboard = () => {
  const [availableTasks, setAvailableTasks] = useState<Complaint[]>([]);
  const [acceptedTasks, setAcceptedTasks] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      console.log('--- Fetching Repairer Tasks ---');
      console.log('Repairer ID:', user?.id);

      const [availableRes, acceptedRes] = await Promise.all([
        api.get('/complaints'),
        api.get('/complaints/accepted-tasks')
      ]);

      console.log('API Response (Available):', availableRes.data);
      console.log('API Response (Accepted):', acceptedRes.data);

      // Filter available tasks to only show Pending
      setAvailableTasks(availableRes.data.filter((c: Complaint) => c.status === 'Pending'));
      
      // Accepted tasks include those explicitly fetched plus any in progress or repaired
      // Actually, let's just use the combined lists for 'My Active Tasks'
      setAcceptedTasks(acceptedRes.data);
      
      // If the main complaints endpoint returns assigned tasks too, we can merge them
      const assignedTasks = availableRes.data.filter((c: Complaint) => c.status !== 'Pending');
      
      // Merge uniquely by ID
      const mergedMyTasks = [...acceptedRes.data];
      assignedTasks.forEach((task: Complaint) => {
        if (!mergedMyTasks.find(t => t._id === task._id)) {
            mergedMyTasks.push(task);
        }
      });
      setAcceptedTasks(mergedMyTasks);

    } catch (err) {
      console.error('Error fetching tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      console.log(`Updating task ${id} to status: ${status}`);
      await api.put(`/complaints/${id}/status`, { status });
      fetchComplaints();
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const openMap = (c: Complaint) => {
    if (c.currentLocation?.latitude && c.currentLocation.longitude) {
      const url = `https://www.google.com/maps?q=${c.currentLocation.latitude},${c.currentLocation.longitude}`;
      console.log('Opening Map with coordinates:', url);
      window.open(url, '_blank');
    } else if (c.manualLocationText) {
      const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.manualLocationText)}`;
      console.log('Opening Map with address:', url);
      window.open(url, '_blank');
    }
  };

  if (loading) return <div className="flex justify-center py-20 min-h-screen bg-[#0a0f1a]"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div></div>;

  const myTasks = acceptedTasks; // All tasks assigned to me (Accepted, Repair Started, Repaired)

  return (
    <div className="space-y-12 bg-[#0a0f1a] min-h-screen p-2 md:p-6 pb-20">
      {/* Active Tasks Section */}
      <section>
        <div className="mb-6 flex items-center gap-3 pl-4">
          <div className="bg-orange-500/10 p-2 rounded-lg border border-orange-500/20">
            <Zap className="text-orange-500 w-6 h-6 border-orange-500" />
          </div>
          <h2 className="text-2xl font-bold text-white font-mono tracking-wide">My Active Tasks</h2>
        </div>

        {myTasks.length === 0 ? (
          <div className="bg-[#151c2c] rounded-2xl border border-slate-700 p-8 text-center text-slate-400 shadow-inner">
            You don't have any active tasks right now. Accept an available task below to get started.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myTasks.map(c => (
              <div key={c._id} className="bg-[#151c2c] border text-left border-slate-700 shadow-lg shadow-orange-900/5 rounded-2xl overflow-hidden hover:shadow-xl hover:border-slate-600 transition-all flex flex-col">
                <div className="h-48 overflow-hidden relative">
                  <span className="absolute top-3 right-3 bg-[#0a0f1a]/80 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-orange-400 border border-orange-500/30 shadow-md z-10 capitalize tracking-wider">
                    {c.status}
                  </span>
                  <img src={`http://127.0.0.1:5000${c.imageUrl}`} alt="Track Issue" className="w-full h-full object-cover" />
                </div>
                
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="text-xl font-bold text-white mb-1">{c.title || c.damageType}</h3>
                  {c.description && <p className="text-sm text-slate-400 mb-3 line-clamp-2">{c.description}</p>}
                  
                  {c.currentLocation?.latitude && c.currentLocation.longitude ? (
                    <p className="text-xs text-slate-400 mb-2 flex items-center gap-2 font-mono">
                      <Map className="w-3.5 h-3.5 text-orange-500" /> 
                      {c.currentLocation.latitude.toFixed(4)}, {c.currentLocation.longitude.toFixed(4)}
                    </p>
                  ) : null}

                  {c.manualLocationText && (
                    <p className="text-xs text-slate-400 mb-4 bg-[#0a0f1a] p-2 rounded-lg border border-slate-700">
                      <strong>Text Loc:</strong> {c.manualLocationText}
                    </p>
                  )}
                  
                  <div className="mt-auto space-y-3 pt-4 border-t border-slate-800">
                    {(c.currentLocation?.latitude || c.manualLocationText) && (
                      <button 
                        onClick={() => openMap(c)}
                        className="w-full flex items-center justify-center gap-2 bg-[#0a0f1a] hover:bg-slate-800 text-slate-300 font-medium py-3 rounded-xl transition-colors border border-slate-700"
                      >
                        <Navigation className="w-4 h-4" />
                        Navigate
                      </button>
                    )}
                    
                    {(c.status === 'Assigned' || c.status === 'Accepted') && (
                      <button 
                        onClick={() => updateStatus(c._id, 'Repair Started')}
                        className="w-full bg-orange-500 hover:bg-orange-600 text-black font-bold py-3 rounded-xl transition-colors shadow-sm"
                      >
                        Start Repair
                      </button>
                    )}
                    
                    {c.status === 'Repair Started' && (
                      <button 
                        onClick={() => updateStatus(c._id, 'Repaired')}
                        className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-black font-bold py-3 rounded-xl transition-colors shadow-sm"
                      >
                        <CheckCircle className="w-5 h-5" />
                        Mark Repaired
                      </button>
                    )}

                    {c.status === 'Repaired' && (
                      <div className="w-full text-center py-3 bg-[#0a0f1a] text-slate-500 rounded-xl font-medium border border-slate-700">
                        Task Finished
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Available Tasks Section */}
      <section>
        <div className="mb-6 pl-4">
          <h2 className="text-2xl font-bold text-white font-mono tracking-wide">Available Jobs</h2>
          <p className="text-slate-400 mt-1">Pending issues waiting for a repairer</p>
        </div>

        {availableTasks.length === 0 ? (
          <div className="bg-[#151c2c] rounded-2xl border border-slate-700 p-8 text-center text-slate-400 shadow-inner">
            No Pending tasks at the moment. Excellent!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {availableTasks.map(c => (
              <div key={c._id} className="bg-[#151c2c] border border-slate-700 rounded-2xl overflow-hidden hover:shadow-lg hover:border-slate-600 transition-all flex flex-col">
                <div className="h-40 overflow-hidden shrink-0">
                  <img src={`http://127.0.0.1:5000${c.imageUrl}`} alt="Track Issue" className="w-full h-full object-cover grayscale opacity-80 hover:grayscale-0 hover:opacity-100 transition-all duration-500" />
                </div>
                
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-white">{c.title || c.damageType}</h3>
                    <span className="text-xs font-bold bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2 py-1 rounded-md shrink-0">New!</span>
                  </div>

                  {c.currentLocation?.latitude && c.currentLocation.longitude ? (
                    <div className="text-xs text-slate-400 mb-2 bg-[#0a0f1a] inline-block px-2 py-1.5 rounded-lg border border-slate-700 font-mono self-start">
                      Loc: {c.currentLocation.latitude.toFixed(4)}, {c.currentLocation.longitude.toFixed(4)}
                    </div>
                  ) : null}

                  {c.manualLocationText && (
                    <div className="text-xs text-slate-400 mb-4 bg-[#0a0f1a] p-2 rounded-lg border border-slate-700 line-clamp-2">
                      {c.manualLocationText}
                    </div>
                  )}
                  
                  <div className="mt-auto pt-4">
                    <button 
                      onClick={() => updateStatus(c._id, 'Accepted')}
                      className="w-full bg-[#0a0f1a] hover:bg-orange-500 border border-slate-700 hover:border-orange-500 text-slate-300 hover:text-black font-bold py-2.5 rounded-xl transition-colors shadow-sm"
                    >
                      Accept Job
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
};

export default RepairerDashboard;
