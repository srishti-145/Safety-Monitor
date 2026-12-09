import { useState, useCallback, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import Webcam from 'react-webcam';
import api from '../services/api';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';
import BoundingBox from '../components/BoundingBox';

export default function Upload() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [category, setCategory] = useState('traffic');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [useCamera, setUseCamera] = useState(false);
  const webcamRef = useRef(null);

  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    setImage(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/jpeg': [], 'image/png': [] },
    maxSize: 10 * 1024 * 1024
  });

  const capturePhoto = () => {
    const imageSrc = webcamRef.current.getScreenshot();
    fetch(imageSrc).then(r => r.blob()).then(blob => {
      const file = new File([blob], 'capture.jpg', { type: 'image/jpeg' });
      setImage(file);
      setPreview(imageSrc);
      setUseCamera(false);
      setResult(null);
    });
  };

  const handleAnalyze = async () => {
    if (!image) return toast.error('Please select or capture an image first');
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('image', image);
      formData.append('category', category);
      const { data } = await api.post('/analysis/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(data.analysis);
      toast.success('Analysis complete!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar />
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Analyze Image</h1>

        <div className="flex gap-3 mb-6">
          <button onClick={() => setUseCamera(false)} className={`px-4 py-2 rounded-lg transition ${!useCamera ? 'bg-blue-600' : 'bg-gray-800 hover:bg-gray-700'}`}>
            Upload Image
          </button>
          <button onClick={() => setUseCamera(true)} className={`px-4 py-2 rounded-lg transition ${useCamera ? 'bg-blue-600' : 'bg-gray-800 hover:bg-gray-700'}`}>
            Use Camera
          </button>
        </div>

        <div className="mb-4">
          <label className="text-gray-400 text-sm block mb-2">Detection Category</label>
          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
            className="bg-gray-800 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="traffic">Traffic (Motorcycle + Helmet)</option>
            <option value="construction">Construction (Helmet + Vest)</option>
          </select>
        </div>

        {useCamera ? (
          <div className="mb-6">
            <Webcam ref={webcamRef} screenshotFormat="image/jpeg" className="rounded-xl w-full" />
            <button onClick={capturePhoto} className="mt-4 bg-green-600 hover:bg-green-700 px-6 py-3 rounded-lg font-semibold w-full transition">
              Capture Photo
            </button>
          </div>
        ) : (
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition mb-6 ${isDragActive ? 'border-blue-400 bg-blue-950' : 'border-gray-700 hover:border-gray-500'}`}
          >
            <input {...getInputProps()} />
            <p className="text-gray-400 text-lg">Drag & drop an image here, or click to browse</p>
            <p className="text-gray-600 text-sm mt-2">JPG, PNG — max 10MB</p>
          </div>
        )}

                {preview && (
          <div className="mb-6 text-center">
            {result ? (
              <BoundingBox
                src={preview}
                detections={result.detections}
                source={result.detectionSource}
              />
            ) : (
              <img src={preview} alt="Preview" className="rounded-xl max-h-80 mx-auto object-contain" />
            )}
          </div>
        )}
        
        <button
          onClick={handleAnalyze}
          disabled={loading || !image}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 py-4 rounded-xl font-bold text-lg transition"
        >
          {loading ? 'Analyzing...' : 'Run Safety Analysis'}
        </button>

        {result && (
          <div className="mt-8 bg-gray-900 rounded-xl p-6 border border-gray-800">
            <div className="flex items-center gap-3 mb-4">
              <span className={`text-2xl font-bold ${result.status === 'safe' ? 'text-green-400' : 'text-red-400'}`}>
                {result.status === 'safe' ? '✅ SAFE' : '⚠️ VIOLATION DETECTED'}
              </span>
              <span className="text-gray-500 text-sm">via {result.detectionSource}</span>
            </div>

            <div className="mb-4">
              <h3 className="font-semibold text-gray-300 mb-2">Detected Objects ({result.detections.length})</h3>
              <div className="flex flex-wrap gap-2">
                {result.detections.map((d, i) => (
                  <span key={i} className="bg-gray-800 text-gray-200 px-3 py-1 rounded-full text-sm">
                    {d.class} <span className="text-blue-400">{d.confidence}%</span>
                  </span>
                ))}
              </div>
            </div>

            {result.violations.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-300 mb-2">Violations</h3>
                {result.violations.map((v, i) => (
                  <div key={i} className={`rounded-lg p-3 mb-2 border ${v.severity === 'high' ? 'bg-red-950 border-red-800 text-red-300' : 'bg-yellow-950 border-yellow-800 text-yellow-300'}`}>
                    <p className="font-semibold">{v.type}</p>
                    <p className="text-sm">{v.description}</p>
                    <span className="text-xs uppercase tracking-wide opacity-70">{v.severity} severity</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}