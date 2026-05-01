import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Train, LogOut, User, Menu, X, PlusCircle } from 'lucide-react';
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
    <nav className="glass-navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center gap-3 group">
              <div className="bg-orange-500/10 p-2 rounded-xl border border-orange-500/20 group-hover:border-orange-500/50 transition-all">
                <Train className="h-7 w-7 text-orange-500" />
              </div>
              <span className="font-bold text-2xl tracking-tighter text-white font-mono">
                TRACK<span className="text-orange-500">SAFE</span>
              </span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden sm:flex sm:items-center sm:space-x-6">

            {user ? (
              <div className="flex items-center gap-4 pl-4 border-l border-slate-800">
                <div className="flex flex-col items-end">
                  <span className="text-sm font-bold text-white leading-none">{user.name}</span>
                  <span className="text-[10px] text-orange-500 uppercase font-bold tracking-widest">{user.role}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2.5 rounded-xl border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition-all"
                  title="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="px-5 py-2.5 text-slate-300 hover:text-white font-semibold transition-colors">Login</Link>
                <Link to="/register" className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl border border-slate-700 transition-all">Register</Link>
              </div>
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
                <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-base font-medium text-red-500 hover:bg-slate-800 border-t border-slate-800">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="block px-4 py-2 text-base font-medium text-slate-300 hover:text-orange-500 hover:bg-slate-800">Login</Link>
                <Link to="/register" className="block px-4 py-2 text-base font-medium text-slate-300 hover:text-orange-500 hover:bg-slate-800">Register</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
