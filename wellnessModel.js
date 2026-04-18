const db = require("../config/db");

/**
 * Get all wellness logs
 */
const getAllWellnessLogs = async () => {
  const [rows] = await db.query(
    "SELECT * FROM wellness_logs ORDER BY log_date DESC"
  );
  return rows;
};

/**
 * Get wellness log by ID
 */
const getWellnessById = async (id) => {
  const [rows] = await db.query(
    "SELECT * FROM wellness_logs WHERE id = ?",
    [id]
  );
  return rows[0];
};

/**
 * Create new wellness log
 */
const createWellnessLog = async (data) => {
  const {
    mood,
    sleep_hours,
    water_intake,
    notes,
    log_date
  } = data;

  const [result] = await db.query(
    `INSERT INTO wellness_logs
     (mood, sleep_hours, water_intake, notes, log_date)
     VALUES (?, ?, ?, ?, ?)`,
    [mood, sleep_hours, water_intake, notes, log_date]
  );

  return result.insertId;
};

/**
 * Update wellness log
 */
const updateWellnessLog = async (id, data) => {
  const {
    mood,
    sleep_hours,
    water_intake,
    notes,
    log_date
  } = data;

  const [result] = await db.query(
    `UPDATE wellness_logs
     SET mood = ?, sleep_hours = ?, water_intake = ?, notes = ?, log_date = ?
     WHERE id = ?`,
    [mood, sleep_hours, water_intake, notes, log_date, id]
  );

  return result.affectedRows;
};

/**
 * Delete wellness log
 */
const deleteWellnessLog = async (id) => {
  const [result] = await db.query(
    "DELETE FROM wellness_logs WHERE id = ?",
    [id]
  );

  return result.affectedRows;
};

module.exports = {
  getAllWellnessLogs,
  getWellnessById,
  createWellnessLog,
  updateWellnessLog,
  deleteWellnessLog
};