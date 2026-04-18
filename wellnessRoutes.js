const express = require("express");
const router = express.Router();

const wellnessController = require("../controllers/wellnessController");

// GET all wellness logs
// GET /api/wellness
router.get("/", wellnessController.getAllWellnessLogs);

// GET single wellness log by ID
// GET /api/wellness/:id
router.get("/:id", wellnessController.getWellnessById);

// ADD new wellness log
// POST /api/wellness
router.post("/", wellnessController.createWellnessLog);

// UPDATE wellness log
// PUT /api/wellness/:id
router.put("/:id", wellnessController.updateWellnessLog);

// DELETE wellness log
// DELETE /api/wellness/:id
router.delete("/:id", wellnessController.deleteWellnessLog);

module.exports = router;