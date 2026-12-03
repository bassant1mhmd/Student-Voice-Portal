
const mongoose = require('mongoose');

const feedbackIdentitySchema = new mongoose.Schema(
  {
    feedback: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Feedback',
      required: true,
      unique: true,
    },

    ownerKey: {
      type: String,
      required: true,
      index: true,
    },

    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: false }
);

module.exports = mongoose.model(
  'FeedbackIdentity',
  feedbackIdentitySchema
);
