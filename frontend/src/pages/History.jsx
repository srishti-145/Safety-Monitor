import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';

export default function History() {
  const [data, setData] = useState({ analyses: [], total: 0, pages: 1 });
  const [filters, setFilters] = useState({ page: 1, status: '', category: '' });

  useEffect(() => {
    const params = new URLSearchParams({ page: filters.page, limit: 10 });
    if (filters.status) params.append('status', filters.status);
    if (filters.category) params.append('category', filters.category);
    api.get(`/analysis?${params}`).then(r => setData(r.data));
  }, [filters]);

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar />
      <div className="max-w-7xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Analysis History</h1>

        <div className="flex gap-3 mb-6">
          <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value, page: 1 })}
            className="bg-gray-800 text-white rounded-lg px-3 py-2 focus:outline-none">
            <option value="">All Status</option>
            <option value="safe">Safe</option>
            <option value="violation">Violation</option>
          </select>
          <select value={filters.category} onChange={e => setFilters({ ...filters, category: e.target.value, page: 1 })}
            className="bg-gray-800 text-white rounded-lg px-3 py-2 focus:outline-none">
            <option value="">All Categories</option>
            <option value="traffic">Traffic</option>
            <option value="construction">Construction</option>
          </select>
        </div>

        <div className="bg-gray-900 rounded-xl border border-gray-800">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 border-b border-gray-800">
                  <th className="text-left p-4">Image</th>
                  <th className="text-left p-4">Date</th>
                  <th className="text-left p-4">Category</th>
                  <th className="text-left p-4">Status</th>
                  <th className="text-left p-4">Detections</th>
                  <th className="text-left p-4">Violations</th>
                  <th className="text-left p-4">Source</th>
                </tr>
              </thead>
              <tbody>
                {data.analyses.map(a => (
                  <tr key={a._id} className="border-b border-gray-800 hover:bg-gray-800 transition">
                    <td className="p-4">
                      <img src={a.imageUrl} alt="" className="w-12 h-12 rounded-lg object-cover" />
                    </td>
                    <td className="p-4 text-gray-300">{new Date(a.createdAt).toLocaleString()}</td>
                    <td className="p-4 capitalize">{a.ruleCategory}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${a.status === 'safe' ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
                        {a.status}
                      </span>
                    </td>
                    <td className="p-4 text-gray-300">{a.detections.length}</td>
                    <td className="p-4 text-gray-300">{a.violations.length}</td>
                    <td className="p-4 text-gray-500 text-xs">{a.detectionSource}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-between items-center p-4 border-t border-gray-800">
            <p className="text-gray-500 text-sm">Total: {data.total} records</p>
            <div className="flex gap-2">
              {Array.from({ length: data.pages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setFilters({ ...filters, page: p })}
                  className={`w-8 h-8 rounded ${filters.page === p ? 'bg-blue-600' : 'bg-gray-800 hover:bg-gray-700'} transition`}>
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}