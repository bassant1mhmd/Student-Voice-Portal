const express = require('express');
const controller = require('../controllers/feedbackController');
const { protect } = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');
const { submitLimiter } = require('../middleware/rateLimiters');

const {
  createFeedbackSchema,
  myFeedbackQuerySchema,
  idParamSchema,
} = require('../validators/feedbackValidator');

const router = express.Router();

router.use(protect, restrictTo('student'));

router.post(
  '/',
  submitLimiter,
  validate(createFeedbackSchema),
  controller.createFeedback
);

router.get(
  '/my-feedback',
  validate(myFeedbackQuerySchema, 'query'),
  controller.getMyFeedback
);

router.get(
  '/:id',
  validate(idParamSchema, 'params'),
  controller.getFeedbackById
);

router.get(
  '/:id/history',
  validate(idParamSchema, 'params'),
  controller.getFeedbackHistory
);

router.delete(
  '/:id',
  validate(idParamSchema, 'params'),
  controller.deleteFeedback
);

module.exports = router;