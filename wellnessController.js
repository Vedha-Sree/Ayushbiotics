const db = require("../config/db");

/**
 * GET ALL WELLNESS LOGS
 * route: GET /api/wellness
 */
exports.getAllWellnessLogs = async (req, res) => {
  try {
    const [logs] = await db.query(
      "SELECT * FROM wellness_logs ORDER BY log_date DESC"
    );

    res.json(logs);
  } catch (error) {
    console.error("Get wellness logs error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * GET SINGLE WELLNESS LOG
 * route: GET /api/wellness/:id
 */
exports.getWellnessById = async (req, res) => {
  try {
    const { id } = req.params;

    const [log] = await db.query(
      "SELECT * FROM wellness_logs WHERE id = ?",
      [id]
    );

    if (log.length === 0) {
      return res.status(404).json({ message: "Wellness log not found" });
    }

    res.json(log[0]);
  } catch (error) {
    console.error("Get wellness log error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * ADD WELLNESS LOG
 * route: POST /api/wellness
 */
exports.createWellnessLog = async (req, res) => {
  try {
    const { mood, sleep_hours, water_intake, notes, log_date } = req.body;

    if (!mood || !log_date) {
      return res.status(400).json({
        message: "Mood and date are required"
      });
    }

    await db.query(
      `INSERT INTO wellness_logs
       (mood, sleep_hours, water_intake, notes, log_date)
       VALUES (?, ?, ?, ?, ?)`,
      [mood, sleep_hours, water_intake, notes, log_date]
    );

    res.status(201).json({ message: "Wellness log added successfully" });
  } catch (error) {
    console.error("Create wellness log error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * UPDATE WELLNESS LOG
 * route: PUT /api/wellness/:id
 */
exports.updateWellnessLog = async (req, res) => {
  try {
    const { id } = req.params;
    const { mood, sleep_hours, water_intake, notes, log_date } = req.body;

    const [result] = await db.query(
      `UPDATE wellness_logs
       SET mood = ?, sleep_hours = ?, water_intake = ?, notes = ?, log_date = ?
       WHERE id = ?`,
      [mood, sleep_hours, water_intake, notes, log_date, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Wellness log not found" });
    }

    res.json({ message: "Wellness log updated successfully" });
  } catch (error) {
    console.error("Update wellness log error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * DELETE WELLNESS LOG
 * route: DELETE /api/wellness/:id
 */
exports.deleteWellnessLog = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM wellness_logs WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Wellness log not found" });
    }

    res.json({ message: "Wellness log deleted successfully" });
  } catch (error) {
    console.error("Delete wellness log error:", error);
    res.status(500).json({ message: "Server error" });
  }
};