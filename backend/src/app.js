// Express app and middleware imports.
const express = require('express')
const cookieParser = require('cookie-parser')
const cors = require('cors')

// Route modules.
const authRoutes = require('./routes/auth.route')
const chatRoutes = require('./routes/chat.route')

const app = express();

// Allow frontend origins to access cookies and API routes.
app.use(cors({
    origin:['http://localhost:5173',
        'http://localhost:5174'
    ],

    credentials:true
}))
// Parse JSON request bodies.
app.use(express.json())
// Parse cookies for auth middleware.
app.use(cookieParser())

// Authentication APIs.
app.use('/api/auth',authRoutes) 
// Chat APIs.
app.use('/api/chat',chatRoutes) 

module.exports = app;