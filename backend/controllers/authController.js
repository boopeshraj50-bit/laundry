const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.register = async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    const normalizedEmail = String(req.body.email || '').toLowerCase().trim();
    const password = String(req.body.password || '');

    if (name.length < 2) return res.status(400).json({ message: 'Name must contain at least 2 characters' });
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });

    if (await User.findOne({ email: normalizedEmail })) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    // Admin access is granted only to the email configured by the application owner.
    const adminEmail = String(process.env.ADMIN_EMAIL || '').toLowerCase().trim();
    const role = adminEmail && normalizedEmail === adminEmail ? 'admin' : 'customer';
    const user = await User.create({
      name,
      email: normalizedEmail,
      password: await bcrypt.hash(password, 12),
      role,
    });

    return res.status(201).json({
      message: 'User registered',
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    return next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    const password = String(req.body.password || '');
    const user = await User.findOne({ email });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: user.id, name: user.name, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' },
    );

    return res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    return next(error);
  }
};
