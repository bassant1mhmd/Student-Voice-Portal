const { query } = require('../config/db');
const { computeOwnerKey } = require('../utils/hmac');

const linkIdentity = ({ feedbackId, user, isAnonymous }, transaction) =>
  query(
    `INSERT INTO FeedbackIdentity (feedbackId, ownerKey, studentId)
     VALUES (@feedbackId, @ownerKey, @studentId)`,
    {
      feedbackId,
      ownerKey: computeOwnerKey(user._id),
      studentId: isAnonymous ? null : user._id
    },
    transaction
  );

const isOwner = async (feedbackId, userId) => {
  const rows = await query(
    `SELECT 1 AS found FROM FeedbackIdentity
     WHERE feedbackId = @feedbackId AND ownerKey = @ownerKey`,
    { feedbackId, ownerKey: computeOwnerKey(userId) }
  );

  return rows.length > 0;
};

module.exports = { linkIdentity, isOwner };
