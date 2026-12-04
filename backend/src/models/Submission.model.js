import mongoose from 'mongoose';

const resultSchema = new mongoose.Schema({
  caseIndex: { type: Number, required: true, min: 0 },
  passed: { type: Boolean, required: true },
  timeMs: { type: Number, min: 0, default: null },
  memoryKb: { type: Number, min: 0, default: null },
  status: { type: String, required: true, maxlength: 80 },
}, { _id: false });

const submissionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  problem: { type: mongoose.Schema.Types.ObjectId, ref: 'CodingProblem', required: true, index: true },
  language: { type: String, enum: ['python', 'javascript', 'java', 'cpp'], required: true },
  sourceCode: { type: String, required: true, maxlength: 20 * 1024 },
  results: { type: [resultSchema], required: true },
  passedCount: { type: Number, required: true, min: 0 },
  total: { type: Number, required: true, min: 1 },
}, { timestamps: { createdAt: true, updatedAt: false } });

submissionSchema.index({ user: 1, createdAt: -1 });

export default mongoose.models.Submission || mongoose.model('Submission', submissionSchema);
