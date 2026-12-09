import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="bg-gray-900 text-white px-6 py-4 flex items-center justify-between">
      <Link to="/dashboard" className="text-xl font-bold text-blue-400">
        🛡️ SafetyMonitor
      </Link>
      <div className="flex items-center gap-6">
        <Link to="/dashboard" className="hover:text-blue-400 transition">Dashboard</Link>
        <Link to="/upload" className="hover:text-blue-400 transition">Analyze</Link>
        <Link to="/history" className="hover:text-blue-400 transition">History</Link>
        <Link to="/reports" className="hover:text-blue-400 transition">Reports</Link>
        <Link to="/live" className="hover:text-blue-400 transition">Live</Link>
        {user?.role === 'admin' && (
          <Link to="/admin" className="hover:text-blue-400 transition">Admin</Link>
        )}
        <Link to="/profile" className="hover:text-blue-400 transition">
          {user?.name}
        </Link>
        <button onClick={handleLogout} className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-sm transition">
          Logout
        </button>
      </div>
    </nav>
  );
}