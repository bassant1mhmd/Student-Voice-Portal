const { query } = require('../config/db');

const COLUMNS = `id AS _id, title, description, type, category, isAnonymous,
  priority, status, department, createdAt, updatedAt`;

const create = async (data, transaction) => {
  const rows = await query(
    `INSERT INTO Feedback (title, description, type, category, isAnonymous)
     OUTPUT INSERTED.id AS _id
     VALUES (@title, @description, @type, @category, @isAnonymous)`,
    {
      title: data.title,
      description: data.description,
      type: data.type,
      category: data.category,
      isAnonymous: data.isAnonymous
    },
    transaction
  );

  return findById(rows[0]._id, transaction);
};

const findById = async (id, transaction) => {
  const rows = await query(
    `SELECT ${COLUMNS} FROM Feedback WHERE id = @id`,
    { id },
    transaction
  );
  return rows[0] || null;
};

// One page of the feedback that belongs to an owner key
const findByOwner = async (ownerKey, { status, type, page, limit, order }) => {
  const params = { ownerKey };
  let where = `WHERE id IN (SELECT feedbackId FROM FeedbackIdentity WHERE ownerKey = @ownerKey)`;

  if (status) {
    where += ' AND status = @status';
    params.status = status;
  }

  if (type) {
    where += ' AND type = @type';
    params.type = type;
  }

  const direction = order === 'asc' ? 'ASC' : 'DESC';

  const [items, count] = await Promise.all([
    query(
      `SELECT ${COLUMNS} FROM Feedback ${where}
       ORDER BY createdAt ${direction}, id ${direction}
       OFFSET @skip ROWS FETCH NEXT @limit ROWS ONLY`,
      { ...params, skip: (page - 1) * limit, limit }
    ),
    query(`SELECT COUNT(*) AS total FROM Feedback ${where}`, params)
  ]);

  return { items, total: count[0].total };
};

const findResponses = (feedbackId) =>
  query(
    `SELECT message, createdAt FROM AdminResponses
     WHERE feedbackId = @feedbackId ORDER BY createdAt`,
    { feedbackId }
  );

const findHistory = (feedbackId) =>
  query(
    `SELECT previousStatus, newStatus, createdAt FROM StatusHistory
     WHERE feedbackId = @feedbackId ORDER BY createdAt`,
    { feedbackId }
  );

// Identity, responses and history are removed automatically (ON DELETE CASCADE)
const remove = (id) => query('DELETE FROM Feedback WHERE id = @id', { id });

module.exports = { create, findById, findByOwner, findResponses, findHistory, remove };
