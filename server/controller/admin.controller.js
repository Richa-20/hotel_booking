import bcrypt from 'bcrypt';
import adminModel from '../model/adminModel.js';
import { setUser, getUser } from "../config/generateToken.js";

const adminController = {

  // Render Login Page
  renderLoginPage: (req, res) => res.render('login', { layout: false }),

  // Admin Login
  loginAdmin: async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        req.session.error = 'Please fill all fields!';
        return res.redirect('/admin/login');
      }
  
      const admin = await adminModel.findOne({ email });
      if (!admin) {
        req.session.error = 'Invalid email or password!';
        return res.redirect('/admin/login');
      }

      const isMatch = await bcrypt.compare(password, admin.password);
      if (!isMatch) {
        req.session.error = 'Invalid email or password!';
        return res.redirect('/admin/login');
      }

      const token = setUser({ _id: admin._id });
      res.cookie('hotel_booking_admin', token, {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000, // 1 day
        sameSite: 'strict',
        // secure: true
      });

      req.session.success = 'Login successful';
      return res.redirect('/admin');

    } catch (error) {
      console.error('loginAdmin error:', error);
      res.status(500).send('Server Error');
    }
  },

  // Admin Logout
  logoutAdmin: async (req, res) => {
    try {
      res.clearCookie('hotel_booking_admin');
      req.session.destroy();
      return res.redirect('/admin/login');
    } catch (error) {
      console.error('logoutAdmin error:', error);
      res.status(500).send('Server Error');
    }
  },

  // Dashboard
  renderDashboard: (req, res) => res.render('dashboard'),

  // Render Add Admin Page
  renderAddAdminPage: async (req, res) => res.render('users/add-user'),

  // Create Admin
  createAdminUser: async (req, res) => {
    try {
      const { name, username, email, password } = req.body;
      if (!name || !username || !email || !password) {
        return res.status(400).json({ success: false, message: 'Please fill all fields!' });
      }

      const existingAdmin = await adminModel.findOne({ $or: [{ email }, { username }] });
      if (existingAdmin) {
        return res.status(400).json({ success: false, message: 'Admin with this email or username already exists!' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      await adminModel.create({ name, username, email, password: hashedPassword });

      res.redirect('/admin/users');

    } catch (error) {
      console.error('createAdminUser error:', error);
      res.status(500).json({ success: false, message: 'Server Error' });
    }
  },

  // Fetch All Admins
  fetchAllAdmins: async (req, res) => {
    try {
      const admins = await adminModel.find({});
      res.render('users/allUser', { users: admins });
    } catch (error) {
      console.error('fetchAllAdmins error:', error);
      res.status(500).json({ success: false, message: 'Server Error' });
    }
  },

  // Fetch Single Admin by ID
  fetchAdminById: async (req, res) => {
    try {
      const admin = await adminModel.findById(req.params.id);
      if (!admin) return res.status(404).json({ success: false, message: 'Admin not found!' });

      res.status(200).json({ success: true, message: 'Admin fetched successfully!', admin });
    } catch (error) {
      console.error('fetchAdminById error:', error);
      res.status(500).json({ success: false, message: 'Server Error' });
    }
  },

  // Update Admin
  updateAdminUser: async (req, res) => {
    try {
      const admin = await adminModel.findById(req.params.id);
      if (!admin) return res.status(404).json({ success: false, message: 'Admin not found!' });

      const updatedAdmin = await adminModel.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      res.status(200).json({ success: true, message: 'Admin updated successfully!', admin: updatedAdmin });

    } catch (error) {
      console.error('updateAdminUser error:', error);
      res.status(500).json({ success: false, message: 'Server Error' });
    }
  },

  // Delete Admin
  deleteAdminUser: async (req, res, next) => {
    try {
      const admin = await adminModel.findByIdAndDelete(req.params.id);
      if (!admin) return res.status(404).json({ success: false, message: 'Admin not found!' });

      res.status(200).json({ success: true, message: 'Admin deleted successfully!' });
    } catch (error) {
      console.error('deleteAdminUser error:', error);
      // next(error);
      res.status(500).json({ success: false, message: 'Server Error' });
    }
  },

  // Change Password
  changeAdminPassword: async (req, res) => {
    try {
      const admin = req.admin;
      const { password, new_password, re_enter_password } = req.body;

      const dbAdmin = await adminModel.findById(admin._id);
      if (!dbAdmin) return res.status(404).json({ success: false, message: 'Admin not found!' });

      const isMatch = await bcrypt.compare(password, dbAdmin.password);
      if (!isMatch) return res.status(400).json({ success: false, message: 'Old password is incorrect!' });

      if (new_password !== re_enter_password) return res.status(400).json({ success: false, message: 'New password and confirm password do not match!' });

      const hashedPassword = await bcrypt.hash(new_password, 10);
      await adminModel.findByIdAndUpdate(admin._id, { password: hashedPassword });

      req.session.success = 'Password updated successfully!';
      res.status(200).json({ success: true, message: 'Password updated successfully!' });

    } catch (error) {
      console.error('changeAdminPassword error:', error);
      res.status(500).json({ success: false, message: 'Server Error' });
    }
  }

};

export default adminController;
