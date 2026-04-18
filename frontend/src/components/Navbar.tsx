import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Train, LogOut, User, Menu, X } from 'lucide-react';
import { useState } from 'react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-[#151c2c] shadow-lg border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <Link to="/" className="flex-shrink-0 flex items-center gap-2">
              <Train className="h-8 w-8 text-orange-500" />
              <span className="font-bold text-xl tracking-tight text-white font-mono">RailGuard AI</span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden sm:flex sm:items-center sm:space-x-4">
            {user ? (
              <>
                <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-[#0a0f1a] border border-slate-800 text-sm font-medium text-slate-300">
                  <User className="h-4 w-4 text-orange-500" />
                  <span>{user.name} ({user.role})</span>
                </div>
                {user.role === 'repairer' && (
                  <Link to="/upload" className="text-slate-300 hover:text-orange-500 px-3 py-2 rounded-md font-medium text-sm transition-colors">
                    Upload Scan
                  </Link>
                )}
                {user.role === 'admin' && (
                  <Link to="/upload" className="text-slate-300 hover:text-orange-500 px-3 py-2 rounded-md font-medium text-sm transition-colors">
                    Upload Scan
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 border border-transparent text-sm font-bold rounded-lg text-black bg-orange-500 hover:bg-orange-600 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500/50"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-slate-300 hover:text-orange-500 px-3 py-2 font-medium text-sm transition-colors">Login</Link>
                <Link to="/register" className="text-slate-300 hover:text-orange-500 px-3 py-2 font-medium text-sm transition-colors">Register</Link>
                <Link to="/raise-query" className="px-4 py-2 border border-transparent text-sm font-bold rounded-lg text-black bg-orange-500 hover:bg-orange-600 shadow-sm transition-all">Raise Query</Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center sm:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-none"
            >
              <span className="sr-only">Open main menu</span>
              {isOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="sm:hidden bg-[#151c2c] border-b border-slate-800">
          <div className="pt-2 pb-3 space-y-1">
            {user ? (
              <>
                <div className="px-4 py-3 bg-[#0a0f1a]">
                  <p className="text-sm font-medium text-white">{user.name}</p>
                  <p className="text-sm text-orange-500 capitalize">{user.role}</p>
                </div>
                <Link to="/upload" className="block px-4 py-2 text-base font-medium text-slate-300 hover:text-orange-500 hover:bg-slate-800">Upload Scan</Link>
                <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-base font-medium text-red-500 hover:bg-slate-800">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="block px-4 py-2 text-base font-medium text-slate-300 hover:text-orange-500 hover:bg-slate-800">Login</Link>
                <Link to="/register" className="block px-4 py-2 text-base font-medium text-slate-300 hover:text-orange-500 hover:bg-slate-800">Register</Link>
                <Link to="/raise-query" className="block px-4 py-2 text-base font-medium text-orange-500 hover:bg-slate-800 border-t border-slate-800">Raise Query</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
