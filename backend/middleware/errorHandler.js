module.exports = (err, req, res, next) => {
  console.error(err);

  if (err.code === 11000) {
    const message = err.keyPattern?.name || err.keyPattern?.normalizedName
      ? 'Service name already exists'
      : 'Email already registered';
    return res.status(409).json({ message });
  }
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid resource ID' });
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: 'Invalid JSON request body' });
  }
  if (err.message && err.message.startsWith('CORS blocked')) {
    return res.status(403).json({ message: 'This website is not allowed to access the API. Check FRONTEND_URL.' });
  }

  return res.status(err.status || 500).json({
    message: process.env.NODE_ENV === 'production' ? 'Server error' : (err.message || 'Server error'),
  });
};
