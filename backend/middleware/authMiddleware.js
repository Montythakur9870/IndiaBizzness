const jwt = require('jsonwebtoken');

// 1. Protect Middleware (Login Check)
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // User ka ID aur Role request me set karein
      req.user = { id: decoded.id, role: decoded.role };

      next(); // Aage badho
    } catch (error) {
      console.error('Token verification failed:', error);
      // Yahan return lagana zaroori hai taki code yahin ruk jaye
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

// 2. Admin Middleware (Role Check - NEW)
// Ye check karega ki user 'admin' hai ya nahi
const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next(); // Agar admin hai to aage jane do
  } else {
    res.status(403).json({ message: 'Not authorized as an admin' });
  }
};

module.exports = { protect, admin };