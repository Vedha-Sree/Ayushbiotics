const db = require("../config/db");

/**
 * Get all vaccines
 */
const getAllVaccines = async () => {
  const [rows] = await db.query(
    "SELECT * FROM vaccines ORDER BY created_at DESC"
  );
  return rows;
};

/**
 * Get vaccine by ID
 */
const getVaccineById = async (id) => {
  const [rows] = await db.query(
    "SELECT * FROM vaccines WHERE id = ?",
    [id]
  );
  return rows[0];
};

/**
 * Create new vaccine record
 */
const createVaccine = async (data) => {
  const {
    name,
    dose_number,
    vaccination_date,
    next_due_date,
    notes
  } = data;

  const [result] = await db.query(
    `INSERT INTO vaccines
     (name, dose_number, vaccination_date, next_due_date, notes)
     VALUES (?, ?, ?, ?, ?)`,
    [name, dose_number, vaccination_date, next_due_date, notes]
  );

  return result.insertId;
};

/**
 * Update vaccine record
 */
const updateVaccine = async (id, data) => {
  const {
    name,
    dose_number,
    vaccination_date,
    next_due_date,
    notes
  } = data;

  const [result] = await db.query(
    `UPDATE vaccines
     SET name = ?, dose_number = ?, vaccination_date = ?, next_due_date = ?, notes = ?
     WHERE id = ?`,
    [name, dose_number, vaccination_date, next_due_date, notes, id]
  );

  return result.affectedRows;
};

/**
 * Delete vaccine record
 */
const deleteVaccine = async (id) => {
  const [result] = await db.query(
    "DELETE FROM vaccines WHERE id = ?",
    [id]
  );

  return result.affectedRows;
};

module.exports = {
  getAllVaccines,
  getVaccineById,
  createVaccine,
  updateVaccine,
  deleteVaccine
};