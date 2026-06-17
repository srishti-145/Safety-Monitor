import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '' });

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/admin/users/${user.id}`, form);
      toast.success('Profile updated');
    } catch {
      toast.error('Update failed');
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar />
      <div className="max-w-xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Profile</h1>
        <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
          <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-6">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="text-gray-400 text-sm block mb-1">Name</label>
              <input className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="text-gray-400 text-sm block mb-1">Email</label>
              <input type="email" className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="text-gray-400 text-sm block mb-1">Role</label>
              <input disabled className="w-full bg-gray-700 text-gray-400 rounded-lg px-4 py-3" value={user?.role} />
            </div>
            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 py-3 rounded-lg font-semibold transition">
              Save Changes
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}