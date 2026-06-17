const axios = require('axios');
const NodeCache = require('node-cache');
const fs = require('fs');

const cache = new NodeCache({ stdTTL: 300 }); // 5 minute cache

const callRoboflow = async (imagePath) => {
  const imageData = fs.readFileSync(imagePath, { encoding: 'base64' });
  const response = await axios.post(
    `https://detect.roboflow.com/${process.env.ROBOFLOW_MODEL_ID}/${process.env.ROBOFLOW_VERSION}`,
    imageData,
    {
      params: { api_key: process.env.ROBOFLOW_API_KEY },
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    }
  );

  return response.data.predictions.map(p => ({
    class: p.class,
    confidence: Math.round(p.confidence * 100),
    bbox: { x: p.x, y: p.y, width: p.width, height: p.height }
  }));
};

const callGoogleVision = async (imagePath) => {
  const imageData = fs.readFileSync(imagePath, { encoding: 'base64' });
  const response = await axios.post(
    `https://vision.googleapis.com/v1/images:annotate?key=${process.env.GOOGLE_VISION_API_KEY}`,
    {
      requests: [{
        image: { content: imageData },
        features: [{ type: 'OBJECT_LOCALIZATION', maxResults: 20 }]
      }]
    }
  );

  const annotations = response.data.responses[0].localizedObjectAnnotations || [];
  return annotations.map(obj => ({
    class: obj.name.toLowerCase(),
    confidence: Math.round(obj.score * 100),
    bbox: {
      x: obj.boundingPoly.normalizedVertices[0].x,
      y: obj.boundingPoly.normalizedVertices[0].y,
      width: obj.boundingPoly.normalizedVertices[2].x - obj.boundingPoly.normalizedVertices[0].x,
      height: obj.boundingPoly.normalizedVertices[2].y - obj.boundingPoly.normalizedVertices[0].y
    }
  }));
};

const getMockDetections = () => [
  { class: 'person', confidence: 95, bbox: { x: 100, y: 80, width: 120, height: 200 } },
  { class: 'motorcycle', confidence: 88, bbox: { x: 80, y: 180, width: 180, height: 140 } }
];

const detectObjects = async (imagePath, imageHash) => {
  const cached = cache.get(imageHash);
  if (cached) return { ...cached, fromCache: true };

  let detections = [];
  let source = 'roboflow';

  try {
    detections = await callRoboflow(imagePath);
  } catch (err) {
    console.warn('Roboflow failed, trying Google Vision:', err.message);
    try {
      detections = await callGoogleVision(imagePath);
      source = 'google_vision';
    } catch (err2) {
      console.warn('Google Vision also failed, using mock:', err2.message);
      detections = getMockDetections();
      source = 'mock';
    }
  }

  const result = { detections, source };
  cache.set(imageHash, result);
  return result;
};

module.exports = { detectObjects };