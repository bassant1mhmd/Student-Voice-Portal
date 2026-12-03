
// One source of truth for allowed values.

module.exports = {
  FEEDBACK_TYPES: ['Complaint', 'Suggestion'],

  CATEGORIES: [
    'Academic Issues',
    'Professors and Teaching Staff',
    'Facilities',
    'IT Services',
    'Student Affairs',
    'Exams',
    'Other'
  ],

  PRIORITIES: ['Low', 'Medium', 'High', 'Urgent'],

  STATUSES: [
    'Pending',
    'Under Review',
    'In Progress',
    'Resolved',
    'Rejected'
  ],

  AI_STATUSES: [
    'pending',
    'processing',
    'completed',
    'failed'
  ]
};
