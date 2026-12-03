
const Feedback = require('../models/Feedback');
const StatusHistory = require('../models/StatusHistory');
const AdminResponse = require('../models/AdminResponse');

const identityService = require('./identityService');
const AppError = require('../utils/AppError');

const toStudentView = (f) => ({
  _id: f._id,
  title: f.title,
  description: f.description,
  type: f.type,
  category: f.category,
  isAnonymous: f.isAnonymous,
  priority: f.priority,
  status: f.status,
  department: f.department,
  createdAt: f.createdAt,
  updatedAt: f.updatedAt,
});

const getOwnedFeedbackOrFail = async (user, feedbackId) => {
  const owns = await identityService.isOwner(feedbackId, user._id);

  const feedback = owns ? await Feedback.findById(feedbackId) : null;

  if (!feedback) {
    throw new AppError('Feedback not found', 404);
  }

  return feedback;
};

const createFeedback = async (user, data) => {
  const feedback = await Feedback.create({
    title: data.title,
    description: data.description,
    type: data.type,
    category: data.category,
    isAnonymous: data.isAnonymous,
  });

  try {
    await identityService.linkIdentity({
      feedbackId: feedback._id,
      user,
      isAnonymous: data.isAnonymous,
    });
  } catch (err) {
    await Feedback.findByIdAndDelete(feedback._id);
    throw err;
  }

  return toStudentView(feedback);
};

const getMyFeedback = async (user, query) => {
  const ids = await identityService.getOwnedFeedbackIds(user._id);

  const filter = { _id: { $in: ids } };

  if (query.status) filter.status = query.status;
  if (query.type) filter.type = query.type;

  const skip = (query.page - 1) * query.limit;
  const direction = query.order === 'asc' ? 1 : -1;

  const [items, total] = await Promise.all([
    Feedback.find(filter)
      .sort({ createdAt: direction })
      .skip(skip)
      .limit(query.limit),

    Feedback.countDocuments(filter),
  ]);

  return {
    items: items.map(toStudentView),

    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
};

const getMyFeedbackById = async (user, feedbackId) => {
  const feedback = await getOwnedFeedbackOrFail(user, feedbackId);

  const responses = await AdminResponse.find({
    feedback: feedback._id,
  })
    .select('message createdAt -_id')
    .sort({ createdAt: 1 });

  return { ...toStudentView(feedback), responses };
};

const getMyFeedbackHistory = async (user, feedbackId) => {
  const feedback = await getOwnedFeedbackOrFail(user, feedbackId);

  return StatusHistory.find({
    feedback: feedback._id,
  })
    .select('previousStatus newStatus createdAt -_id')
    .sort({ createdAt: 1 });
};

const deleteMyFeedback = async (user, feedbackId) => {
  const feedback = await getOwnedFeedbackOrFail(user, feedbackId);

  if (feedback.status !== 'Pending') {
    throw new AppError(
      'Only feedback with status Pending can be deleted',
      409
    );
  }

  await Promise.all([
    StatusHistory.deleteMany({ feedback: feedback._id }),
    AdminResponse.deleteMany({ feedback: feedback._id }),
    identityService.deleteByFeedback(feedback._id),
  ]);

  await feedback.deleteOne();
};

module.exports = {
  createFeedback,
  getMyFeedback,
  getMyFeedbackById,
  getMyFeedbackHistory,
  deleteMyFeedback,
};
