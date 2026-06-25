// User persistence and auth helpers.
const userModel = require('../model/user.model')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

// Register a user, hash password, and issue auth cookie.
async function userRegister(req, res) {
    try {

        // Basic payload validation.
        const { email, fullName, password } = req.body
        const firstName = fullName?.firstName?.trim()
        const lastName = fullName?.lastName?.trim()
        const normalizedEmail = email?.toLowerCase().trim()

        if (!normalizedEmail || !firstName || !lastName || !password?.trim()) {
            return res.status(400).json({ message: "All fields required" })
        }

        if (!process.env.JWT_SIGN) {
            console.log('Register Error: JWT_SIGN is not set')
            return res.status(500).json({ message: 'Server configuration error' })
        }

        // Avoid duplicate accounts.
        const isUserPresent = await userModel.findOne({ email: normalizedEmail })

        if (isUserPresent) {
            return res.status(409).json({
                message: "User already present"
            })
        }

        // Never store raw passwords.
        const hashPassword = await bcrypt.hash(password, 10)

        // Persist newly registered user.
        const user = await userModel.create({
            fullName: {
                firstName,
                lastName
            },
            email: normalizedEmail,
            password: hashPassword
        })

        // Sign short-lived session token.
        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SIGN,
            { expiresIn: "1d" }
        )

        // Store auth token in a secure HTTP-only cookie.
        res.cookie('token', token, {
            httpOnly: true
        })

        return res.status(201).json({
            message: "User created successfully",
            user: {
                email: user.email,
                _id: user._id,
                fullName: user.fullName
            }
        })

    } catch (error) {
        if (error?.code === 11000) {
            return res.status(409).json({ message: 'User already present' })
        }

        console.log("Register Error:", error)
        return res.status(500).json({ message: "Server Error" })
    }
}

async function loginUser(req, res) {
    try {

        // Validate credentials against stored user record.
        const { email, password } = req.body

        const user = await userModel.findOne({ email })

        if (!user) {
            return res.status(400).json({
                message: "Invalid email"
            })
        }

        // Verify password hash before issuing token.
        const isPasswordCorrect = await bcrypt.compare(password, user.password)

        if (!isPasswordCorrect) {
            return res.status(400).json({
                message: "Invalid password"
            })
        }

        // Create login token for authenticated session.
        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SIGN,
            { expiresIn: "1d" }
        )

        res.cookie("token", token, {
            httpOnly: true
        })

        return res.status(200).json({
            message: "User logged in successfully",
            user: {
                email: user.email,
                _id: user._id,
                fullName: user.fullName
            }
        })

    } catch (error) {
        console.log("Login Error:", error)
        return res.status(500).json({ message: "Server Error" })
    }
}

module.exports = { userRegister, loginUser }