// Checks that required fields exist in req.body
module.exports = (fields) => (req, res, next) => {
  const missing = fields.filter((f) => req.body[f] === undefined || req.body[f] === '');
  if (missing.length) return res.status(400).json({ message: `Missing: ${missing.join(', ')}` });
  next();
};
