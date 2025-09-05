// import express from 'express';
// const app = express();
// import dotenv from 'dotenv'
// dotenv.config()
// import config from "./config/config.js"
// import connectDB from "./config/db.js";
// import path from 'path';

// import adminRoutes from "./routes/admin.routes.js"
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// // Set EJS as the view engine
// app.set('view engine', 'ejs');

// // Set views folder
// app.set('views', path.join(__dirname, 'views'));
// app.use('/assets', express.static(path.join(__dirname, 'assets')));
// app.use('/admin', adminRoutes);
// // app.get('/', (req, res) => {
// //     res.send('Hello World');
// // });

// app.listen(config.port, () => {
//     console.log(`Server running on port ${config.port}`)
//     connectDB()
// });



import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import config from './config/config.js';
import connectDB from './config/db.js';
import adminRoutes from './routes/admin.routes.js';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import session from 'express-session';
import expressLayouts from 'express-ejs-layouts';
const app = express();
dotenv.config();

// Fix __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

app.use(morgan('dev'));
app.use(cookieParser());
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'supersecretkey',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, httpOnly: true, maxAge: 1000 * 60 * 60 }, // 1 hr
  })
);

// View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Express EJS Layouts
app.use(expressLayouts);
app.set('layout', 'layouts/main'); // default layout file

// Static Files
app.use('/assets', express.static(path.join(__dirname, 'assets')));

// Routes
app.use('/admin', adminRoutes);

// Default route
// app.get('/', (req, res) => {
//   res.render('index', { title: 'Hotel Booking System' });
// });

// 404 Not Found handler
app.use((req, res, next) => {
  res.status(404);
  res.status(404).send('Page Not Found');
  // res.render('404', { title: 'Page Not Found' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.stack);
  res.status(500);
  res.status(500).send('Internal Server Error');
  // res.render('500', { title: 'Server Error', error: err.message });
});

// Start Server
app.listen(config.port, async () => {
  try {
    await connectDB();
    console.log(`✅ Server running on http://localhost:${config.port}/admin/login`);
  } catch (err) {
    console.error('❌ DB Connection Failed:', err.message);
    process.exit(1);
  }
});
