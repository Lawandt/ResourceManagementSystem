
const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const login = async (req, res) => {
    try {
        const { userid, password } = req.body;

        // Validate input
        if (!userid || !password) {
            return res.status(400).json({
                message: "User ID and password are required"
            });
        }

        // Find user in MySQL
        const [users] = await db.execute(
            "SELECT userid, password FROM cuser WHERE userid = ?",
            [userid]
        );

        if (users.length === 0) {
            return res.status(401).json({
                message: "Invalid user ID or password"
            });
        }

        const user = users[0];

        // Verify password
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid user ID or password"
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            { userid: user.userid },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        return res.status(200).json({
            message: "Login successful",
            token: token,
            user: {
                userid: user.userid
            }
        });

    } catch (error) {
        console.error("Login Error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

module.exports = { login };
