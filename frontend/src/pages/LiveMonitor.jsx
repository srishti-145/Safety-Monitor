import { useState, useRef, useEffect } from 'react';
import Webcam from 'react-webcam';
import api from '../services/api';
import Navbar from '../components/Navbar';
import BoundingBox from '../components/BoundingBox';
import toast from 'react-hot-toast';

const INTERVAL = 5000; // har 5 second mein ek frame
const MAX_FRAMES = 60; // 60 frames = lagbhag 5 minute, phir apne aap band

export default function LiveMonitor() {
  const [running, setRunning] = useState(false);
  const [category, setCategory] = useState('traffic');
  const [frame, setFrame] = useState(null);
  const [result, setResult] = useState(null);
  const [count, setCount] = useState(0);

  const webcamRef = useRef(null);
  const busyRef = useRef(false);
  const countRef = useRef(0);

  const analyzeFrame = async () => {
    if (busyRef.current || !webcamRef.current) return;
    const shot = webcamRef.current.getScreenshot();
    if (!shot) return;

    busyRef.current = true;
    try {
      const blob = await (await fetch(shot)).blob();
      const fd = new FormData();
      fd.append('image', new File([blob], 'frame.jpg', { type: 'image/jpeg' }));
      fd.append('category', category);

      const { data } = await api.post('/analysis/live', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setFrame(shot);
      setResult(data);
      countRef.current += 1;
      setCount(countRef.current);

      if (countRef.current >= MAX_FRAMES) {
        setRunning(false);
        toast('Live monitoring stopped (5 minute limit)');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Live check failed');
      setRunning(false);
    } finally {
      busyRef.current = false;
    }
  };

  useEffect(() => {
    if (!running) return;
    analyzeFrame();
    const id = setInterval(analyzeFrame, INTERVAL);
    return () => clearInterval(id);
  }, [running, category]);

  const toggle = () => {
    if (running) {
      setRunning(false);
    } else {
      countRef.current = 0;
      setCount(0);
      setFrame(null);
      setResult(null);
      setRunning(true);
    }
  };

  const isViolation = result?.status === 'violation';

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar />
      <div className="max-w-6xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-2">Live Monitor</h1>
        <p className="text-gray-400 mb-6">
          Camera chalu karo. Har 5 second mein ek frame check hota hai.
        </p>

        <div className="flex flex-wrap items-center gap-3 mb-6">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            disabled={running}
            className="bg-gray-800 rounded-lg px-3 py-2"
          >
            <option value="traffic">Traffic</option>
            <option value="construction">Construction</option>
          </select>

          <button
            onClick={toggle}
            className={`px-5 py-2 rounded-lg ${
              running ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'
            }`}
          >
            {running ? 'Stop Monitoring' : 'Start Monitoring'}
          </button>

          <span className="text-gray-400 text-sm">
            Frames checked: {count} / {MAX_FRAMES}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <h2 className="font-semibold mb-3">Camera</h2>
            <Webcam
              ref={webcamRef}
              audio={false}
              screenshotFormat="image/jpeg"
              videoConstraints={{ width: 640, height: 480 }}
              onUserMediaError={() => toast.error('Camera permission nahi mili')}
              className="rounded-xl w-full"
            />
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <h2 className="font-semibold mb-3">Last Result</h2>

            {!result && (
              <p className="text-gray-500">
                {running ? 'Pehla frame check ho raha hai...' : 'Start dabao.'}
              </p>
            )}

            {result && (
              <>
                <span
                  className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mb-3 ${
                    isViolation ? 'bg-red-600' : 'bg-green-600'
                  }`}
                >
                  {isViolation ? 'VIOLATION' : 'SAFE'}
                </span>

                <div className="mb-3">
                  <BoundingBox src={frame} detections={result.detections} source={result.source} />
                </div>

                {result.violations.length > 0 && (
                  <ul className="text-sm text-red-300 list-disc pl-5">
                    {result.violations.map((v, i) => (
                      <li key={i}>{v.message || v.type}</li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}