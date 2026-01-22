const jwt = require('jsonwebtoken');

const protect = async (req, res, next) => {
  let token;

  // Check header for 'Bearer <token>'
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Add user info to request (excluding password logic handled in controller usually, 
      // but here we just pass ID and Role for efficiency)
      req.user = { id: decoded.id, role: decoded.role };

      next();
    } catch (error) {
      console.error('Token verification failed:', error);
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

// Exporting as an object so we can use destructuring { protect }
module.exports = { protect };