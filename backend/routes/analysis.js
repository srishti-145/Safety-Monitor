const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const cloudinary = require('cloudinary').v2;
const { protect } = require('../middleware/auth');
const { detectObjects } = require('../services/detectionService');
const { evaluateRules } = require('../services/ruleEngine');
const Analysis = require('../models/Analysis');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error('Only JPG and PNG files allowed'));
  }
});

router.post('/analyze', protect, upload.single('image'), async (req, res) => {
  const fs = require('fs');
  try {
    if (!req.file) return res.status(400).json({ message: 'No image uploaded' });

    const start = Date.now();
    const imageHash = crypto.createHash('md5').update(fs.readFileSync(req.file.path)).digest('hex');
    const category = req.body.category || 'traffic';

    const { detections, source } = await detectObjects(req.file.path, imageHash);
    const violations = evaluateRules(detections, category);

    let imageUrl = '';
    let imagePublicId = '';

    try {
      const uploaded = await cloudinary.uploader.upload(req.file.path, { folder: 'safety-monitor' });
      imageUrl = uploaded.secure_url;
      imagePublicId = uploaded.public_id;
    } catch {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    fs.unlinkSync(req.file.path);

    const analysis = await Analysis.create({
      user: req.user._id,
      imageUrl,
      imagePublicId,
      detections,
      violations,
      status: violations.length > 0 ? 'violation' : 'safe',
      ruleCategory: category,
      detectionSource: source,
      processingTime: Date.now() - start
    });

    res.json({ success: true, analysis });
  } catch (err) {
    if (req.file?.path && require('fs').existsSync(req.file.path))
      require('fs').unlinkSync(req.file.path);
    res.status(500).json({ message: err.message });
  }
});

router.post('/live', protect, upload.single('image'), async (req, res) => {
  const fs = require('fs');
  try {
    if (!req.file) return res.status(400).json({ message: 'No frame received' });

    const start = Date.now();
    const imageHash = crypto.createHash('md5').update(fs.readFileSync(req.file.path)).digest('hex');
    const category = req.body.category || 'traffic';

    const { detections, source } = await detectObjects(req.file.path, imageHash);
    const violations = evaluateRules(detections, category);

    fs.unlinkSync(req.file.path);

    res.json({
      detections,
      violations,
      status: violations.length > 0 ? 'violation' : 'safe',
      source,
      processingTime: Date.now() - start
    });
  } catch (err) {
    if (req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(500).json({ message: err.message });
  }
});

router.get('/', protect, async (req, res) => {
  try {
    const { page = 1, limit = 10, status, category, startDate, endDate } = req.query;
    const query = { user: req.user._id };
    if (status) query.status = status;
    if (category) query.ruleCategory = category;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const total = await Analysis.countDocuments(query);
    const analyses = await Analysis.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ analyses, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/stats', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [total, safe, violation, trend] = await Promise.all([
      Analysis.countDocuments({ user: userId }),
      Analysis.countDocuments({ user: userId, status: 'safe' }),
      Analysis.countDocuments({ user: userId, status: 'violation' }),
      Analysis.aggregate([
        { $match: { user: userId, createdAt: { $gte: sevenDaysAgo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 }, violations: { $sum: { $cond: [{ $eq: ['$status', 'violation'] }, 1, 0] } } } },
        { $sort: { _id: 1 } }
      ])
    ]);

    const violationTypes = await Analysis.aggregate([
      { $match: { user: userId, status: 'violation' } },
      { $unwind: '$violations' },
      { $group: { _id: '$violations.type', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    res.json({ total, safe, violation, trend, violationTypes });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const analysis = await Analysis.findOne({ _id: req.params.id, user: req.user._id });
    if (!analysis) return res.status(404).json({ message: 'Not found' });
    res.json({ analysis });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;