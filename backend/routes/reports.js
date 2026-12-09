const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Analysis = require('../models/Analysis');

const buildQuery = (req) => {
  const { startDate, endDate, status, category } = req.query;
  const query = { user: req.user._id };
  if (status) query.status = status;
  if (category) query.ruleCategory = category;
  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) query.createdAt.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      query.createdAt.$lte = end;
    }
  }
  return query;
};

// Summary and rows for the Reports page
router.get('/summary', protect, async (req, res) => {
  try {
    const rows = await Analysis.find(buildQuery(req)).sort({ createdAt: -1 });
    const total = rows.length;
    const violations = rows.filter((r) => r.status === 'violation').length;
    res.json({
      total,
      safe: total - violations,
      violations,
      rate: total ? Math.round((violations / total) * 100) : 0,
      rows,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CSV download
router.get('/csv', protect, async (req, res) => {
  try {
    const rows = await Analysis.find(buildQuery(req)).sort({ createdAt: -1 });
    const header = 'Date,Category,Status,Detections,Violations,Source,ProcessingMs\n';
    const lines = rows.map((r) =>
      [
        new Date(r.createdAt).toISOString(),
        r.ruleCategory,
        r.status,
        r.detections.length,
        r.violations.map((v) => v.type).join(' | '),
        r.detectionSource,
        r.processingTime,
      ].join(',')
    );
    res.header('Content-Type', 'text/csv');
    res.attachment('safety-report.csv');
    res.send(header + lines.join('\n'));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;