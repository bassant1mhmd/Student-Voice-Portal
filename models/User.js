const bcrypt = require('bcrypt');
const { query } = require('../config/db');

const SALT_ROUNDS = 12;

// Columns that are safe to return (no password)
const COLUMNS = 'id AS _id, name, email, role, isActive, createdAt, updatedAt';

const findById = async (id) => {
  const rows = await query(`SELECT ${COLUMNS} FROM Users WHERE id = @id`, { id });
  return rows[0] || null;
};

// Includes the password hash, used only for login
const findByEmailWithPassword = async (email) => {
  const rows = await query(
    `SELECT ${COLUMNS}, password FROM Users WHERE email = @email`,
    { email }
  );
  return rows[0] || null;
};

const create = async ({ name, email, password, role = 'student' }) => {
  const hash = await bcrypt.hash(password, SALT_ROUNDS);

  const rows = await query(
    `INSERT INTO Users (name, email, password, role)
     OUTPUT INSERTED.id AS _id
     VALUES (@name, @email, @hash, @role)`,
    { name, email: email.trim().toLowerCase(), hash, role }
  );

  return findById(rows[0]._id);
};

const comparePassword = (candidate, hash) => bcrypt.compare(candidate, hash);

module.exports = { findById, findByEmailWithPassword, create, comparePassword };
