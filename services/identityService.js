
const FeedbackIdentity = require('../models/FeedbackIdentity');

const { computeOwnerKey } = require('../utils/hmac');

const linkIdentity = async ({ feedbackId, user, isAnonymous }) => {
  await FeedbackIdentity.create({
    feedback: feedbackId,
    ownerKey: computeOwnerKey(user._id),
    student: isAnonymous ? null : user._id,
  });
};

const getOwnedFeedbackIds = (userId) =>
  FeedbackIdentity.distinct('feedback', {
    ownerKey: computeOwnerKey(userId),
  });

const isOwner = async (feedbackId, userId) => {
  const found = await FeedbackIdentity.exists({
    feedback: feedbackId,
    ownerKey: computeOwnerKey(userId),
  });

  return Boolean(found);
};

const deleteByFeedback = (feedbackId) =>
  FeedbackIdentity.deleteOne({ feedback: feedbackId });

module.exports = {
  linkIdentity,
  getOwnedFeedbackIds,
  isOwner,
  deleteByFeedback,
};
