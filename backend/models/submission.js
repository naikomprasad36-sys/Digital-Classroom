
import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema(
  {
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assignment',
      required: true,
    },

    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    answer: {
      type: String,
      required: true,
    },

    submittedAt: {
      type: Date,
      default: Date.now,
    },

    marks: {
      type: Number,
      default: null,
    },

    feedback: {
      type: String,
      default: '',
    },

    status: {
      type: String,
      enum: ['submitted', 'reviewed'],
      default: 'submitted',
    },
  },
  { timestamps: true }
);

// One student can submit an assignment only once
submissionSchema.index(
  { assignment: 1, student: 1 },
  { unique: true }
);

const Submission = mongoose.model(
  'Submission',
  submissionSchema
);

export default Submission;
