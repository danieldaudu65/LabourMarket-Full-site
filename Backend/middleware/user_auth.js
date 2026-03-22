const jwt = require('jsonwebtoken');
const User = require('../models/user');
const Admin = require('../models/admin');

// Basic authentication middleware
const userAuth = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.header('Authorization');
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.substring(7)
      : req.header('x-auth-token');

    // Check if no token
    if (!token) {
      return res.status(401).json({
        msg: 'No token provided, authorization denied'
      });
    }

    // get from from header
    const from = req.header('From');

    // check if no from
    if (!from) {
      return res.status(401).json({ status: 'error', msg: 'From header must be set' })
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // set the token in the request object
    req.token = token;
    
    // check if from is user or admin
    if (from === 'user') {
      // Get user from database
      const user = await User.findById(decoded._id).lean();

      if (!user) {
        return res.status(401).json({
          msg: 'Token valid but user not found'
        });
      }

      // add from to the user object
      user.from = 'user';

      req.user = user;
      next();
    } else {
      // Get admin from database (might add other admin related checks)
      const admin = await Admin.findById(decoded._id).lean();

      if (!admin) {
        return res.status(401).json({
          msg: 'Token valid but admin not found'
        });
      }

      // check if admin is blocked or deleted
      if (admin.is_blocked || admin.is_deleted) {
        return res.status(403).json({
          msg: 'cant access this account, you are blocked or deleted'
        });
      }

      // add from to the admin object
      admin.from = 'admin';

      req.user = admin;
      next();
    }
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        msg: 'Token has expired'
      });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        msg: 'Invalid token'
      });
    }

    console.error('Auth middleware error:', error);
    res.status(500).json({
      msg: 'Server error during authentication'
    });
  }
};

module.exports = userAuth