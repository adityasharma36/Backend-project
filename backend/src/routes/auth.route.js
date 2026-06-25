// Express router and auth controllers.
const express = require('express')
const {userRegister,loginUser} = require('../controller/auth.controller')

const route = express.Router();

// Register a new user.
route.post('/register',userRegister )
// Login existing user.
route.post('/login',loginUser)

module.exports = route;