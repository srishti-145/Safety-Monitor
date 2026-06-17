const evaluateRules = (detections, category = 'traffic') => {
  const classes = detections.map(d => d.class.toLowerCase());
  const has = (label) => classes.includes(label);
  const violations = [];

  if (category === 'traffic') {
    if (has('person') && has('motorcycle')) {
      if (!has('helmet')) {
        violations.push({
          type: 'HELMET_VIOLATION',
          severity: 'high',
          description: 'Motorcycle rider detected without a helmet'
        });
      }
    }
  }

  if (category === 'construction') {
    if (has('person')) {
      if (!has('helmet')) {
        violations.push({
          type: 'SAFETY_VIOLATION',
          severity: 'high',
          description: 'Worker detected without a safety helmet'
        });
      }
      if (has('helmet') && !has('safety vest') && !has('vest')) {
        violations.push({
          type: 'VEST_VIOLATION',
          severity: 'low',
          description: 'Worker has helmet but is missing a safety vest'
        });
      }
    }
  }

  return violations;
};

module.exports = { evaluateRules };