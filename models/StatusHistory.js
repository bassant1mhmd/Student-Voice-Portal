
const mongoose = require('mongoose');

const { STATUSES } = require('../config/constants');

const statusHistorySchema = new mongoose.Schema(
  {
    feedback: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Feedback',
      required: true,
      index: true,
    },

    previousStatus: {
      type: String,
      enum: STATUSES,
      required: true,
    },

    newStatus: {
      type: String,
      enum: STATUSES,
      required: true,
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    adminNote: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = mongoose.model('StatusHistory', statusHistorySchema);
