import { Link, useLocation } from 'react-router-dom';
import { 
  BarChart3, 
  Briefcase, 
  CheckCircle2, 
  Clock, 
  LayoutDashboard, 
  PlusCircle, 
  Settings, 
  ShieldAlert,
  Users,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const Sidebar = ({ isOpen, setIsOpen }: SidebarProps) => {
  const { user } = useAuth();
  const location = useLocation();

  const adminLinks = [
    { title: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { title: 'All Complaints', path: '/admin?filter=all', icon: ShieldAlert },
    { title: 'Pending', path: '/admin?filter=pending', icon: Clock },
    { title: 'Accepted Tasks', path: '/admin?filter=accepted', icon: ShieldAlert },
    { title: 'In Progress', path: '/admin?filter=in_progress', icon: Clock },
    { title: 'Repairers', path: '/admin/repairers', icon: Users },
  ];

  const repairerLinks = [
    { title: 'My Dashboard', path: '/repairer', icon: LayoutDashboard },
    { title: 'Available Jobs', path: '/repairer?filter=pending', icon: Briefcase },
    { title: 'Accepted Tasks', path: '/repairer?filter=accepted', icon: ShieldAlert },
    { title: 'In Progress', path: '/repairer?filter=in_progress', icon: Clock },
    { title: 'Completed', path: '/repairer?filter=completed', icon: CheckCircle2 },
  ];

  const links = user?.role === 'admin' ? adminLinks : repairerLinks;

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 bottom-0 w-64 bg-[#0a0f1a] border-r border-slate-800/50 z-50 transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:block
      `}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 flex items-center justify-between">
            <h2 className="text-xl font-bold bg-gradient-to-r from-orange-400 to-amber-400 bg-clip-text text-transparent font-mono">
              COMMAND CENTER
            </h2>
            <button onClick={() => setIsOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
              <X size={20} />
            </button>
          </div>

          {/* Nav Links */}
          <nav className="flex-1 px-4 space-y-2 mt-4">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname + location.search === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-xl transition-all group
                    ${isActive 
                      ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' 
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'}
                  `}
                >
                  <Icon size={18} className={isActive ? 'text-orange-400' : 'text-slate-500 group-hover:text-slate-300'} />
                  <span className="font-medium">{link.title}</span>
                </Link>
              );
            })}
          </nav>

          {/* Footer Info */}
          <div className="p-6 mt-auto">
            <div className="bg-[#111827] rounded-2xl p-4 border border-slate-800">
              <p className="text-xs text-slate-500 uppercase font-bold tracking-widest mb-1">System Status</p>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs text-slate-300 font-medium">All Services Online</span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
