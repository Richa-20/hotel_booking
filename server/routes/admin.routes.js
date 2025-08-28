import express from 'express';
import adminController from '../controllers/adminController.js';
import { verifyAdmin } from '../middleware/auth.middleware.js'; // Middleware to protect routes

const router = express.Router();


// ----------------- Public Routes -----------------

// Render login page
router.get('/login', adminController.renderLoginPage);

// Admin login
router.post('/login', adminController.loginAdmin);

// ----------------- Protected Routes -----------------
// Middleware `verifyAdmin` ensures only logged-in admins access these routes
router.use(verifyAdmin);

// Admin logout
router.get('/logout', adminController.logoutAdmin);

// Dashboard
router.get('/dashboard', adminController.renderDashboard);

// Admin CRUD
router.get('/users', adminController.fetchAllAdmins);           // Get all admins
router.get('/users/add', adminController.renderAddAdminPage);   // Render Add Admin page
router.post('/users', adminController.createAdminUser);         // Create new admin
router.get('/users/:id', adminController.fetchAdminById);       // Get single admin
router.put('/users/:id', adminController.updateAdminUser);      // Update admin
router.delete('/users/:id', adminController.deleteAdminUser);   // Delete admin

// Change password
router.put('/users/:id/change-password', adminController.changeAdminPassword);


export default router;
