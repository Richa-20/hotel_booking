import jwt from 'jsonwebtoken';
import adminModel from '../model/adminModel.js';
import config from '../config/config.js'

export const verifyAdmin = async (req, res, next) => {
  try {
    // Get token from cookie
    const token = req.cookies.hotel_booking_admin;

    if (!token) {
      req.session.error = 'Please login to access this page';
      return res.redirect('/admin/login');
    }

    // Verify token
    const decoded = jwt.verify(token, config.JWT_SECRET);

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

export const checkAlreadyLogin = (req, res, next) => {
    const token = req.cookies.hotel_booking_admin;

    if (token) {
        try {
            const decoded = jwt.verify(token, config.JWT_SECRET);
            if (decoded && decoded._id) {
                // Admin already logged in → redirect to dashboard
                return res.redirect("/admin");
            }
        } catch (error) {
            // Token invalid  or expired → then continue to login page
            return next();
        }
    }

    // No token → continue to login page
    next();
};