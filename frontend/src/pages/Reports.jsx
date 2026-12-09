import { useEffect, useState } from 'react';
import jsPDF from 'jspdf';
import api from '../services/api';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';

export default function Reports() {
  const [filters, setFilters] = useState({ startDate: '', endDate: '', status: '', category: '' });
  const [data, setData] = useState({ total: 0, safe: 0, violations: 0, rate: 0, rows: [] });

  const params = () => {
    const p = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => v && p.append(k, v));
    return p.toString();
  };

  useEffect(() => {
    api.get(`/reports/summary?${params()}`)
      .then((r) => setData(r.data))
      .catch(() => toast.error('Could not load report'));
  }, [filters]);

  const downloadCSV = async () => {
    const res = await api.get(`/reports/csv?${params()}`, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'safety-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Safety Monitoring Report', 14, 18);
    doc.setFontSize(11);
    doc.text(`Total checks: ${data.total}`, 14, 30);
    doc.text(`Safe: ${data.safe}   Violations: ${data.violations}   Violation rate: ${data.rate}%`, 14, 38);
    let y = 50;
    data.rows.slice(0, 35).forEach((r) => {
      const line = `${new Date(r.createdAt).toLocaleString()} | ${r.ruleCategory} | ${r.status} | ${r.violations.map((v) => v.type).join(', ') || '-'}`;
      doc.text(line, 14, y);
      y += 7;
      if (y > 280) { doc.addPage(); y = 20; }
    });
    doc.save('safety-report.pdf');
  };

  const card = (label, value, color) => (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <p className="text-gray-400 text-sm">{label}</p>
      <p className={`text-3xl font-bold ${color}`}>{value}</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar />
      <div className="max-w-6xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Reports</h1>

        <div className="flex flex-wrap gap-3 mb-6">
          <input type="date" value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
            className="bg-gray-800 rounded-lg px-3 py-2" />
          <input type="date" value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
            className="bg-gray-800 rounded-lg px-3 py-2" />
          <select value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="bg-gray-800 rounded-lg px-3 py-2">
            <option value="">All Categories</option>
            <option value="traffic">Traffic</option>
            <option value="construction">Construction</option>
          </select>
          <select value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="bg-gray-800 rounded-lg px-3 py-2">
            <option value="">All Status</option>
            <option value="safe">Safe</option>
            <option value="violation">Violation</option>
          </select>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {card('Total Checks', data.total, 'text-white')}
          {card('Safe', data.safe, 'text-green-400')}
          {card('Violations', data.violations, 'text-red-400')}
          {card('Violation Rate', `${data.rate}%`, 'text-yellow-400')}
        </div>

        <div className="flex gap-3">
          <button onClick={downloadCSV} className="bg-blue-600 hover:bg-blue-700 px-5 py-2 rounded-lg">
            Download CSV
          </button>
          <button onClick={downloadPDF} className="bg-green-600 hover:bg-green-700 px-5 py-2 rounded-lg">
            Download PDF
          </button>
        </div>
      </div>
    </div>
  );
}