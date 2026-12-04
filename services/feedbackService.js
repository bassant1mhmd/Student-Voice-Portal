const Feedback = require('../models/Feedback');
const identityService = require('./identityService');
const AppError = require('../utils/AppError');
const { withTransaction } = require('../config/db');
const { computeOwnerKey } = require('../utils/hmac');

const getOwnedFeedbackOrFail = async (user, feedbackId) => {
  const owns = await identityService.isOwner(feedbackId, user._id);

  const feedback = owns ? await Feedback.findById(feedbackId) : null;

  if (!feedback) {
    throw new AppError('Feedback not found', 404);
  }

  return feedback;
};

const createFeedback = (user, data) =>
  withTransaction(async (transaction) => {
    const feedback = await Feedback.create(data, transaction);

    await identityService.linkIdentity(
      { feedbackId: feedback._id, user, isAnonymous: data.isAnonymous },
      transaction
    );

    return feedback;
  });

const getMyFeedback = async (user, filters) => {
  const { items, total } = await Feedback.findByOwner(
    computeOwnerKey(user._id),
    filters
  );

  return {
    items,
    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages: Math.ceil(total / filters.limit)
    }
  };
};

const getMyFeedbackById = async (user, feedbackId) => {
  const feedback = await getOwnedFeedbackOrFail(user, feedbackId);
  const responses = await Feedback.findResponses(feedback._id);

  return { ...feedback, responses };
};

const getMyFeedbackHistory = async (user, feedbackId) => {
  const feedback = await getOwnedFeedbackOrFail(user, feedbackId);

  return Feedback.findHistory(feedback._id);
};

const deleteMyFeedback = async (user, feedbackId) => {
  const feedback = await getOwnedFeedbackOrFail(user, feedbackId);

  if (feedback.status !== 'Pending') {
    throw new AppError('Only feedback with status Pending can be deleted', 409);
  }

  await Feedback.remove(feedback._id);
};

module.exports = {
  createFeedback,
  getMyFeedback,
  getMyFeedbackById,
  getMyFeedbackHistory,
  deleteMyFeedback
};
