// ==========================================
// LOAD ENVIRONMENT VARIABLES
// ==========================================

require('dotenv').config();


// ==========================================
// IMPORT PACKAGES
// ==========================================

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');


// ==========================================
// IMPORT ROUTES
// ==========================================

const studentRoutes = require('./routes/studentRoutes');
const authRoutes = require('./routes/authRoutes');
const contactRoutes = require('./routes/contactRoutes');


// ==========================================
// CREATE EXPRESS APP
// ==========================================

const app = express();
app.set('trust proxy', 1);

// ==========================================
// SECURITY MIDDLEWARE
// ==========================================

app.use(helmet());
// RATE LIMITING
app.use(rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 100,               // Maximum 100 requests
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many requests. Please try again later.'
    }
}));

// ==========================================
// CORS CONFIGURATION
// ==========================================

const allowedOrigins = (
    process.env.CORS_ORIGIN ||
    'https://mohanmurugesh4-del.github.io,https://student-management-frontend-rq08.onrender.com,http://localhost:5500,http://127.0.0.1:5500,http://localhost:3000,http://localhost:5173'
).split(',').map(origin => origin.trim());



// ==========================================
// BODY PARSER
// ==========================================

app.use(express.json({
    limit: '10kb'
}));


// ==========================================
// RATE LIMITING
// ==========================================

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: 'draft-8',
    legacyHeaders: false,

    message: {
        success: false,
        message: 'Too many requests. Please try again later.'
    }
});


// Authentication rate limiter
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,

    message: {
        success: false,
        message: 'Too many authentication attempts. Please try again later.'
    }
});


// ==========================================
// HEALTH CHECK
// ==========================================

app.get('/health', (req, res) => {

    res.status(200).json({
        success: true,
        status: 'ok',
        message: 'Server is healthy'
    });

});


// ==========================================
// API ROUTES
// ==========================================

// General API rate limiting
app.use('/api', apiLimiter);


// Authentication routes
app.use('/api/auth', authLimiter, authRoutes);


// Student routes (JWT protected)
app.use('/api/students', studentRoutes);


// Public contact routes (no JWT required)
app.use('/api/contact', contactRoutes);


// ==========================================
// DEFAULT ROUTE
// ==========================================

app.get('/', (req, res) => {

    res.send('Student API is running successfully!');

});


// ==========================================
// HANDLE UNKNOWN ROUTES
// ==========================================

app.use((req, res) => {

    res.status(404).json({
        success: false,
        message: 'Route not found'
    });

});

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use((err, req, res, next) => {

    console.error('Server Error:', err.message);

    // CORS Error
    if (err.message === 'Not allowed by CORS') {
        return res.status(403).json({
            success: false,
            message: 'Origin not allowed'
        });
    }

    // Handle invalid JSON
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({
            success: false,
            message: 'Invalid JSON format'
        });
    }

    // General Server Error
    res.status(err.status || 500).json({
        success: false,
        message: err.status && err.status < 500
            ? err.message
            : 'Something went wrong'
    });

});

// ==========================================
// SERVER PORT
// ==========================================

const PORT = process.env.PORT || 3001;


// ==========================================
// CONNECT DATABASE AND START SERVER
// ==========================================

const startServer = async () => {

    try {

        if (!process.env.MONGO_URI) {
            throw new Error('MONGO_URI is missing in .env');
        }

        await mongoose.connect(process.env.MONGO_URI);

        console.log('MongoDB connected successfully');

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {

        console.error('Server startup failed:', error.message);

        process.exit(1);

    }

};


// ==========================================
// START APPLICATION
// ==========================================

startServer();