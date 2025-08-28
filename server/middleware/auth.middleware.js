import jwt from 'jsonwebtoken';
import adminModel from '../models/adminModel.js';

export const verifyAdmin = async (req, res, next) => {
  try {
    // Get token from cookie
    const token = req.cookies.real_estate_admin;

    if (!token) {
      req.session.error = 'Please login to access this page';
      return res.redirect('/admin/login');
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find admin in DB
    const admin = await adminModel.findById(decoded._id);
    if (!admin) {
      req.session.error = 'Admin not found';
      return res.redirect('/admin/login');
    }

    // Attach admin to request object
    req.admin = admin;

    // Continue to next middleware / route
    next();

  } catch (error) {
    console.error('verifyAdmin error:', error);
    req.session.error = 'Authentication failed. Please login again';
    return res.redirect('/admin/login');
  }
};
