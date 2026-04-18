import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Auth from './pages/Auth';
import AdminDashboard from './pages/AdminDashboard';
import RepairerDashboard from './pages/RepairerDashboard';
import UploadComplaint from './pages/UploadComplaint';
import { useAuth } from './context/AuthContext';

const ProtectedRoute = ({ children, role }: { children: React.ReactNode, role?: string }) => {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (role && user.role !== role) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

function App() {
  const { user } = useAuth();

  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            {/* Public/Guest Routes */}
            <Route path="/login" element={!user ? <Auth /> : <Navigate to="/" />} />
            <Route path="/register" element={!user ? <Auth /> : <Navigate to="/" />} />
            <Route path="/raise-query" element={!user ? <Auth /> : <Navigate to="/" />} />

            {/* Default Route based on role */}
            <Route path="/" element={
              user ? (
                user.role === 'admin' ? <Navigate to="/admin" /> : <Navigate to="/repairer" />
              ) : (
                <Navigate to="/login" />
              )
            } />

            {/* Admin Routes */}
            <Route path="/admin" element={
              <ProtectedRoute role="admin">
                <AdminDashboard />
              </ProtectedRoute>
            } />

            {/* Repairer Routes */}
            <Route path="/repairer" element={
              <ProtectedRoute role="repairer">
                <RepairerDashboard />
              </ProtectedRoute>
            } />

            {/* Upload Complaint */}
            <Route path="/upload" element={
              <ProtectedRoute>
                <UploadComplaint />
              </ProtectedRoute>
            } />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
