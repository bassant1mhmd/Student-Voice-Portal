const asyncHandler = require('../utils/asyncHandler');
const feedbackService = require('../services/feedbackService');

const createFeedback = asyncHandler(async (req, res) => {
  const data = await feedbackService.createFeedback(req.user, req.body);
  res.status(201).json({
    success: true,
    message: 'Feedback submitted successfully',
    data: { feedback: data },
  });
});

const getMyFeedback = asyncHandler(async (req, res) => {
  const result = await feedbackService.getMyFeedback(req.user, req.query);
  res.status(200).json({ success: true, message: 'Your feedback', data: result });
});

const getFeedbackById = asyncHandler(async (req, res) => {
  const feedback = await feedbackService.getMyFeedbackById(req.user, req.params.id);
  res.status(200).json({ success: true, message: 'Feedback details', data: { feedback } });
});

const getFeedbackHistory = asyncHandler(async (req, res) => {
  const history = await feedbackService.getMyFeedbackHistory(req.user, req.params.id);
  res.status(200).json({ success: true, message: 'Status history', data: { history } });
});

const deleteFeedback = asyncHandler(async (req, res) => {
  await feedbackService.deleteMyFeedback(req.user, req.params.id);
  res.status(200).json({ success: true, message: 'Feedback deleted', data: null });
});

module.exports = {
  createFeedback,
  getMyFeedback,
  getFeedbackById,
  getFeedbackHistory,
  deleteFeedback,
};