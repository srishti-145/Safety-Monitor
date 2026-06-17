import { useEffect, useState } from 'react';
import api from '../services/api';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({});
  const [tab, setTab] = useState('users');

  const fetchUsers = () => api.get('/admin/users').then(r => setUsers(r.data.users));

  useEffect(() => {
    fetchUsers();
    api.get('/admin/stats').then(r => setStats(r.data));
  }, []);

  const toggleActive = async (user) => {
    await api.patch(`/admin/users/${user._id}`, { isActive: !user.isActive });
    toast.success('User updated');
    fetchUsers();
  };

  const changeRole = async (user, role) => {
    await api.patch(`/admin/users/${user._id}`, { role });
    toast.success('Role updated');
    fetchUsers();
  };

  const deleteUser = async (id) => {
    if (!confirm('Delete this user?')) return;
    await api.delete(`/admin/users/${id}`);
    toast.success('User deleted');
    fetchUsers();
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar />
      <div className="max-w-7xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Admin Panel</h1>

        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Total Users', value: stats.totalUsers },
            { label: 'Total Analyses', value: stats.totalAnalyses },
            { label: 'Total Violations', value: stats.totalViolations }
          ].map(s => (
            <div key={s.label} className="bg-gray-900 rounded-xl p-4 border border-gray-800">
              <p className="text-gray-400 text-sm">{s.label}</p>
              <p className="text-3xl font-bold text-blue-400">{s.value ?? '—'}</p>
            </div>
          ))}
        </div>

        <div className="bg-gray-900 rounded-xl border border-gray-800">
          <div className="p-4 border-b border-gray-800">
            <h2 className="font-semibold">User Management</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 border-b border-gray-800">
                  <th className="text-left p-4">Name</th>
                  <th className="text-left p-4">Email</th>
                  <th className="text-left p-4">Role</th>
                  <th className="text-left p-4">Status</th>
                  <th className="text-left p-4">Joined</th>
                  <th className="text-left p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id} className="border-b border-gray-800 hover:bg-gray-800 transition">
                    <td className="p-4">{u.name}</td>
                    <td className="p-4 text-gray-400">{u.email}</td>
                    <td className="p-4">
                      <select value={u.role} onChange={e => changeRole(u, e.target.value)}
                        className="bg-gray-700 text-white rounded px-2 py-1 text-xs">
                        <option value="viewer">Viewer</option>
                        <option value="officer">Officer</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs ${u.isActive ? 'bg-green-900 text-green-300' : 'bg-gray-700 text-gray-400'}`}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="p-4 text-gray-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="p-4 flex gap-2">
                      <button onClick={() => toggleActive(u)} className="text-xs bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded transition">
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button onClick={() => deleteUser(u._id)} className="text-xs bg-red-900 hover:bg-red-800 px-2 py-1 rounded transition">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}