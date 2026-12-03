
const mongoose = require('mongoose');

const {
  FEEDBACK_TYPES,
  CATEGORIES,
  PRIORITIES,
  STATUSES,
  AI_STATUSES,
} = require('../config/constants');

const feedbackSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: 3,
      maxlength: 150,
    },

    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: 10,
      maxlength: 3000,
    },

    type: {
      type: String,
      enum: FEEDBACK_TYPES,
      required: true,
    },

    category: {
      type: String,
      enum: CATEGORIES,
      default: 'Other',
    },

    isAnonymous: {
      type: Boolean,
      required: true,
    },

    priority: {
      type: String,
      enum: [...PRIORITIES, null],
      default: null,
    },

    status: {
      type: String,
      enum: STATUSES,
      default: 'Pending',
    },

    department: {
      type: String,
      trim: true,
      default: null,
    },

    aiStatus: {
      type: String,
      enum: AI_STATUSES,
      default: 'pending',
    },

    aiAttempts: {
      type: Number,
      default: 0,
    },

    aiSummary: {
      type: String,
      default: null,
    },

    aiClassification: {
      category: {
        type: String,
        enum: [...CATEGORIES, null],
        default: null,
      },

      type: {
        type: String,
        enum: [...FEEDBACK_TYPES, null],
        default: null,
      },

      priority: {
        type: String,
        enum: [...PRIORITIES, null],
        default: null,
      },

      confidence: {
        type: Number,
        min: 0,
        max: 1,
        default: null,
      },

      duplicateOf: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Feedback',
        },
      ],
    },

    aiLastError: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

feedbackSchema.index({ title: 'text', description: 'text' });
feedbackSchema.index({ status: 1, priority: 1, createdAt: -1 });
feedbackSchema.index({ category: 1 });
feedbackSchema.index({ type: 1 });
feedbackSchema.index({ department: 1 });
feedbackSchema.index({ aiStatus: 1 });

module.exports = mongoose.model('Feedback', feedbackSchema);
