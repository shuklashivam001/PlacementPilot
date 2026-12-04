import mongoose from 'mongoose';

const caseSchema = new mongoose.Schema({
  input: { type: String, required: true, maxlength: 12000 },
  expectedOutput: { type: String, required: true, maxlength: 4000 },
}, { _id: false });

const codingProblemSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
  title: { type: String, required: true, trim: true, maxlength: 140 },
  statement: { type: String, required: true, maxlength: 8000 },
  difficulty: { type: String, enum: ['easy', 'medium'], required: true },
  topics: { type: [String], default: [], validate: (items) => items.length <= 8 },
  constraints: { type: [String], default: [], validate: (items) => items.length <= 12 },
  starterCode: {
    python: { type: String, required: true, maxlength: 5000 },
    javascript: { type: String, required: true, maxlength: 5000 },
    java: { type: String, required: true, maxlength: 5000 },
    cpp: { type: String, required: true, maxlength: 5000 },
  },
  publicTestCases: { type: [caseSchema], required: true, validate: (items) => items.length >= 1 && items.length <= 10 },
  hiddenTestCases: { type: [caseSchema], required: true, validate: (items) => items.length >= 1 && items.length <= 30 },
}, { timestamps: true });

export default mongoose.models.CodingProblem || mongoose.model('CodingProblem', codingProblemSchema);
