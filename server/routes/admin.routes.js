import express from 'express';
import adminController from '../controller/admin.controller.js';
import roomController from '../controller/room.controller.js';
import { verifyAdmin, checkAlreadyLogin } from '../middleware/auth.middleware.js'; // Middleware to protect routes
import flashMessage from '../middleware/flashMessage.middleware.js';
import {upload,roomImage} from '../middleware/multer.middleware.js';
const router = express.Router();


// ----------------- Public Routes -----------------

// Render login page
router.get('/login', checkAlreadyLogin, flashMessage, adminController.renderLoginPage);

// Admin login
router.post('/login', adminController.loginAdmin);

// ----------------- Protected Routes -----------------
// Middleware `verifyAdmin` ensures only logged-in admins access these routes
router.use(verifyAdmin);

// Admin logout
router.get('/logout', flashMessage, adminController.logoutAdmin);

// Dashboard
router.get('/', flashMessage, adminController.renderDashboard);

// Admin CRUD
router.get('/users', flashMessage, adminController.fetchAllAdmins);           // Get all admins
router.get('/users/add', flashMessage, adminController.renderAddAdminPage);   // Render Add Admin page
router.post('/users', flashMessage, adminController.createAdminUser);         // Create new admin
router.get('/users/:id', flashMessage, adminController.fetchAdminById);       // Get single admin
router.put('/users/:id', flashMessage, adminController.updateAdminUser);      // Update admin
router.delete('/users/:id', flashMessage, adminController.deleteAdminUser);   // Delete admin

// Change password
router.put('/users/:id/change-password', flashMessage, adminController.changeAdminPassword);

// ----------------- Room Routes -----------------
router.get('/rooms', flashMessage, roomController.renderRoomPage);         // Get all room 
router.get('/api/rooms', flashMessage, roomController.getRoomApi);            // Get Rooms (API with pagination for DataTable)
router.get('/rooms/add', flashMessage, roomController.renderAddRoomPage);  // Render Add Room  page
router.post('/rooms', flashMessage, roomImage.single('image'), roomController.createRoom);              // Create new room 
router.get('/rooms/edit/:id', flashMessage, roomController.fetchRoomById);    // Render Edit room  page
router.post('/rooms/edit/:id', flashMessage,roomImage.single('image'), roomController.updateRoom);       // Update room 
router.get('/rooms/delete/:id', flashMessage, roomController.deleteRoom);     // Delete room 
+
// ----------------- Room category Routes -----------------
router.get('/room-categories', flashMessage, roomController.renderRoomCategoryPage);         // Get all room category
router.get('/api/room-categories', flashMessage, roomController.getRoomCategoryApi);                   // Get all room category (API with pagination for DataTable)
router.get('/room-categories/add', flashMessage, roomController.renderAddRoomCategoryPage);        // Render Add Room category page
router.post('/room-categories', flashMessage, roomController.createRoomCategory);            // Create new room category
router.get('/room-categories/edit/:id', flashMessage, roomController.fetchRoomCategoryById);          // Get Single room category
router.post('/room-categories/edit/:id', flashMessage, roomController.updateRoomCategory);       // Update room category
router.get('/room-categories/delete/:id', flashMessage, roomController.deleteRoomCategory);     // Delete room category


// ----------------- Room facility Routes -----------------
router.get('/room-facilities', flashMessage, roomController.renderRoomFaciliityPage);         // Get all room facility
router.get('/api/room-facilities', flashMessage, roomController.getFacilitiesApi);            // Get Facilities (API with pagination for DataTable)
router.get('/room-facilities/add', flashMessage, roomController.renderAddRoomFaciliityPage);  // Render Add Room facility page
router.post('/room-facilities', flashMessage, roomController.createRoomFaciliity);              // Create new room facility
router.get('/room-facilities/edit/:id', flashMessage, roomController.fetchRoomFaciliityById);    // Render Edit room facility
router.post('/room-facilities/edit/:id', flashMessage, roomController.updateRoomFaciliity);       // Update room facility
router.get('/room-facilities/delete/:id', flashMessage, roomController.deleteRoomFaciliity);     // Delete room facility

export default router;
 