import { Link } from 'react-router-dom';

export default function Landing() {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <nav className="flex justify-between items-center px-8 py-5 border-b border-gray-800">
        <span className="text-xl font-bold text-blue-400">🛡️ SafetyMonitor</span>
        <div className="flex gap-4">
          <Link to="/login" className="text-gray-300 hover:text-white transition">Sign In</Link>
          <Link to="/register" className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition">Get Started</Link>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-24 text-center">
        <h1 className="text-6xl font-extrabold mb-6 bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
          AI-Powered Safety Compliance
        </h1>
        <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
          Instantly detect safety violations in images using computer vision. Upload or capture photos — get real-time compliance analysis.
        </p>
        <Link to="/register" className="bg-blue-600 hover:bg-blue-700 text-white text-lg px-8 py-4 rounded-xl font-semibold transition inline-block">
          Start Analyzing Free
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto px-6 pb-24">
        {[
          { icon: '🪖', title: 'Helmet Detection', desc: 'Detect missing helmets on motorcyclists and construction workers in seconds.' },
          { icon: '🦺', title: 'Vest Compliance', desc: 'Verify safety vest usage on job sites with high-accuracy object detection.' },
          { icon: '📊', title: 'Analytics Dashboard', desc: 'Track trends, view violation history, and export compliance reports.' }
        ].map(f => (
          <div key={f.title} className="bg-gray-900 rounded-xl p-6 border border-gray-800 text-center">
            <div className="text-4xl mb-4">{f.icon}</div>
            <h3 className="font-bold text-lg mb-2">{f.title}</h3>
            <p className="text-gray-400 text-sm">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}