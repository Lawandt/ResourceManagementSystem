
const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");

const {
    getAllResources,
    updateResourceAvailability
} = require("../controllers/resourceController");

// GET: Retrieve all resources
router.get("/", verifyToken, getAllResources);

// PUT: Update resource availability
router.put("/:id", verifyToken, updateResourceAvailability);

module.exports = router;
