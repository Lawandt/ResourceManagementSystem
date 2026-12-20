
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const db = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/resources", require("./routes/resourceRoutes"));

app.get("/", (req, res) => {
    res.send("Resource Management System Backend is Running!");
});

async function startServer() {
    try {
        const connection = await db.getConnection();

        console.log("MySQL Connected Successfully!");

        connection.release();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("MySQL Connection Failed:", error.message);
    }
}

startServer();
