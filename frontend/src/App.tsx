import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Auth from './pages/Auth';
import AdminDashboard from './pages/AdminDashboard';
import RepairerDashboard from './pages/RepairerDashboard';
import RepairerManagement from './pages/RepairerManagement';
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
      <div className="min-h-screen flex flex-col bg-transparent">
        <Navbar />
        <main className="flex-1 w-full">
          <Routes>
            <Route path="/login" element={!user ? <Auth /> : <Navigate to="/" />} />
            <Route path="/register" element={!user ? <Auth /> : <Navigate to="/" />} />
            <Route path="/raise-query" element={<Navigate to="/upload" />} />

            <Route path="/" element={
              user ? (
                user.role === 'admin' ? <Navigate to="/admin" /> : 
                user.role === 'repairer' ? <Navigate to="/repairer" /> :
                <Navigate to="/upload" />
              ) : (
                <Navigate to="/login" />
              )
            } />

            <Route path="/admin/repairers" element={
              <ProtectedRoute role="admin">
                <RepairerManagement />
              </ProtectedRoute>
            } />

            <Route path="/admin/*" element={
              <ProtectedRoute role="admin">
                <AdminDashboard />
              </ProtectedRoute>
            } />

            <Route path="/repairer/*" element={
              <ProtectedRoute role="repairer">
                <RepairerDashboard />
              </ProtectedRoute>
            } />

            <Route path="/upload" element={<UploadComplaint />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
