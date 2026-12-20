
const db = require("../config/db");

// ======================================
// 1. Get all resources + Filter resources
// ======================================
const getAllResources = async (req, res) => {
    try {
        const { availability } = req.query;
        console.log("FILTER DEBUG:", availability);

        let sql = "SELECT resourceId, resourcename, availability FROM resource";
        let params = [];

        // Validate and apply availability filter
        if (availability !== undefined) {

            if (availability !== "true" && availability !== "false") {
                return res.status(400).json({
                    message: "Availability filter must be true or false"
                });
            }

            sql += " WHERE availability = ?";
            params.push(availability === "true");
        }

        const [resources] = await db.execute(sql, params);

        return res.status(200).json({
            message: "Resources retrieved successfully",
            count: resources.length,
            resources: resources
        });

    } catch (error) {
        console.error("Get Resources Error:", error.message);

        return res.status(500).json({
            message: "Unable to retrieve resources"
        });
    }
};


// ======================================
// 2. Update resource availability
// ======================================
const updateResourceAvailability = async (req, res) => {
    try {
        const resourceId = req.params.id;
        const { availability } = req.body;

        if (typeof availability !== "boolean") {
            return res.status(400).json({
                message: "Availability must be true or false"
            });
        }

        const [existingResource] = await db.execute(
            "SELECT resourceId FROM resource WHERE resourceId = ?",
            [resourceId]
        );

        if (existingResource.length === 0) {
            return res.status(404).json({
                message: "Resource not found"
            });
        }

        await db.execute(
            "UPDATE resource SET availability = ? WHERE resourceId = ?",
            [availability, resourceId]
        );

        return res.status(200).json({
            message: "Resource availability updated successfully",
            resourceId: Number(resourceId),
            availability: availability
        });

    } catch (error) {
        console.error("Update Resource Error:", error.message);

        return res.status(500).json({
            message: "Unable to update resource"
        });
    }
};


// ======================================
// 3. Export controller functions
// ======================================
module.exports = {
    getAllResources,
    updateResourceAvailability
};
