import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import api from '../services/api';
import Navbar from '../components/Navbar';

const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6'];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    api.get('/analysis/stats').then(r => setStats(r.data));
    api.get('/analysis?limit=5').then(r => setRecent(r.data.analyses));
  }, []);

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar />
      <div className="max-w-7xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total Analyses', value: stats?.total ?? '—', color: 'blue' },
            { label: 'Safe', value: stats?.safe ?? '—', color: 'green' },
            { label: 'Violations', value: stats?.violation ?? '—', color: 'red' }
          ].map(card => (
            <div key={card.label} className="bg-gray-900 rounded-xl p-6 border border-gray-800">
              <p className="text-gray-400 text-sm">{card.label}</p>
              <p className={`text-4xl font-bold mt-1 text-${card.color}-400`}>{card.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <h2 className="font-semibold text-lg mb-4">Activity — Last 7 Days</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stats?.trend || []}>
                <XAxis dataKey="_id" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <Tooltip contentStyle={{ background: '#1f2937', border: 'none', color: '#fff' }} />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Analyses" />
                <Bar dataKey="violations" fill="#ef4444" radius={[4, 4, 0, 0]} name="Violations" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <h2 className="font-semibold text-lg mb-4">Top Violation Types</h2>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={stats?.violationTypes || []} dataKey="count" nameKey="_id" outerRadius={80} label>
                  {(stats?.violationTypes || []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Legend />
                <Tooltip contentStyle={{ background: '#1f2937', border: 'none', color: '#fff' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-gray-900 rounded-xl border border-gray-800">
          <div className="p-6 flex justify-between items-center border-b border-gray-800">
            <h2 className="font-semibold text-lg">Recent Analyses</h2>
            <Link to="/history" className="text-blue-400 hover:underline text-sm">View all</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 border-b border-gray-800">
                  <th className="text-left p-4">Date</th>
                  <th className="text-left p-4">Category</th>
                  <th className="text-left p-4">Status</th>
                  <th className="text-left p-4">Violations</th>
                </tr>
              </thead>
              <tbody>
                {recent.map(a => (
                  <tr key={a._id} className="border-b border-gray-800 hover:bg-gray-800 transition">
                    <td className="p-4 text-gray-300">{new Date(a.createdAt).toLocaleDateString()}</td>
                    <td className="p-4 capitalize">{a.ruleCategory}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${a.status === 'safe' ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
                        {a.status}
                      </span>
                    </td>
                    <td className="p-4 text-gray-300">{a.violations.length}</td>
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