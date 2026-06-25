/**
 * server.js - Payslip Management System for SMEs
 * Entry point: wires up Express, sessions, view engine, and routes.
 */
require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');
const methodOverride = require('method-override');
const fs = require('fs');
const helmet = require('helmet');

const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const employeeRoutes = require('./routes/employee');

const app = express();
const PORT = process.env.PORT || 3000;

// Ensure data directories exist
fs.mkdirSync(path.join(__dirname, 'data', 'payslips'), { recursive: true });

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
// Use Helmet for security headers
app.use(helmet({
  contentSecurityPolicy: false, // Disabling CSP temporarily to allow inline scripts/styles if present in EJS
}));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Basic input sanitization middleware to strip <script> tags
app.use((req, res, next) => {
  const sanitize = (obj) => {
    for (let key in obj) {
      if (typeof obj[key] === 'string') {
        obj[key] = obj[key].replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
      } else if (typeof obj[key] === 'object' && obj[key] !== null) {
        sanitize(obj[key]);
      }
    }
  };
  if (req.body) sanitize(req.body);
  if (req.query) sanitize(req.query);
  next();
});

app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'payslip-sme-secret-key-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    maxAge: 1000 * 60 * 60 * 8, // 8 hour session
    httpOnly: true, // Prevents client-side JS from reading the cookie
    secure: process.env.NODE_ENV === 'production', // Ensure cookies are sent over HTTPS in production
    sameSite: 'strict' // Mitigate CSRF
  }
}));

// Make companyName / currentUser available to every view
app.use((req, res, next) => {
  res.locals.companyName = process.env.COMPANY_NAME || 'payDesk';
  res.locals.currentUser = req.session.user || null;
  next();
});

// Routes
app.use('/', authRoutes);
app.use('/admin', adminRoutes);
app.use('/employee', employeeRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).render('error', { title: 'Page Not Found', message: 'The page you requested does not exist.' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error', { title: 'Server Error', message: 'Something went wrong. Please try again.' });
});

app.listen(PORT, () => {
  console.log(`Payslip Management System running at http://localhost:${PORT}`);
});
