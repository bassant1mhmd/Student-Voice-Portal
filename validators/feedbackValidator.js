
const Joi = require('joi');

const {
  FEEDBACK_TYPES,
  CATEGORIES,
  STATUSES,
} = require('../config/constants');

const createFeedbackSchema = Joi.object({
  title: Joi.string().trim().min(3).max(150).required(),
  description: Joi.string().trim().min(10).max(3000).required(),
  type: Joi.string().valid(...FEEDBACK_TYPES).required(),
  category: Joi.string().valid(...CATEGORIES).default('Other'),
  isAnonymous: Joi.boolean().required(),
});

const myFeedbackQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(10),
  status: Joi.string().valid(...STATUSES),
  type: Joi.string().valid(...FEEDBACK_TYPES),
  order: Joi.string().valid('asc', 'desc').default('desc'),
});

const idParamSchema = Joi.object({
  id: Joi.number().integer().min(1).max(2147483647).required(),
});

module.exports = {
  createFeedbackSchema,
  myFeedbackQuerySchema,
  idParamSchema,
};
