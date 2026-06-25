// User model and JWT utility for request authentication.
const User = require('../model/user.model');
const jwt = require('jsonwebtoken');

// Protect routes by validating auth cookie and attaching user to request.
const authUser = async (req, res, next) => {

    // Token is stored as an HTTP-only cookie.
    const { token } = req.cookies;

    if (!token) {
        return res.status(401).json({
            message: "Unauthorized"
        });
    }

    try {
        // Decode and validate JWT signature.
        const decoded = jwt.verify(token, process.env.JWT_SIGN);

        // Fetch current user so downstream handlers can trust req.user.
        const user = await User.findById(decoded.id);

        if (!user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

    // Pass authenticated user to next middleware/controller.
        req.user = user;
        next();

    } catch (error) {
        console.log(error);
        return res.status(401).json({
            message: "Unauthorized"
        });
    }
};

module.exports = { authUser };