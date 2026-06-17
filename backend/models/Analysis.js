const mongoose = require('mongoose');

const detectionSchema = new mongoose.Schema({
  class: String,
  confidence: Number,
  bbox: {
    x: Number, y: Number,
    width: Number, height: Number
  }
});

const violationSchema = new mongoose.Schema({
  type: String,
  severity: { type: String, enum: ['low', 'medium', 'high'] },
  description: String
});

const analysisSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  imageUrl: { type: String, required: true },
  imagePublicId: String,
  detections: [detectionSchema],
  violations: [violationSchema],
  status: { type: String, enum: ['safe', 'violation'], default: 'safe' },
  ruleCategory: { type: String, enum: ['traffic', 'construction'], default: 'traffic' },
  detectionSource: { type: String, enum: ['roboflow', 'google_vision', 'mock'], default: 'roboflow' },
  processingTime: Number,
  notes: String
}, { timestamps: true });

module.exports = mongoose.model('Analysis', analysisSchema);