import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId, required: true },
  selectedIndex: { type: Number, min: 0, max: 3, required: true },
  timeSpentSec: { type: Number, min: 0, max: 3600, required: true },
}, { _id: false });

const snapshotSchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
  type: { type: String, enum: ['aptitude', 'technical'], required: true },
  topic: { type: String, required: true },
  difficulty: { type: String, required: true },
  text: { type: String, required: true },
  options: { type: [String], required: true },
  correctIndex: { type: Number, required: true, min: 0, max: 3 },
  explanation: { type: String, required: true },
  tags: { type: [String], default: [] },
}, { _id: false });

const topicBreakdownSchema = new mongoose.Schema({
  topic: { type: String, required: true },
  correct: { type: Number, required: true, min: 0 },
  total: { type: Number, required: true, min: 0 },
}, { _id: false });

const attemptSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  mode: { type: String, enum: ['aptitude', 'technical'], required: true },
  questions: { type: [snapshotSchema], required: true },
  answers: { type: [answerSchema], default: [] },
  score: { type: Number, min: 0, default: null },
  totalQuestions: { type: Number, required: true, min: 1 },
  topicBreakdown: { type: [topicBreakdownSchema], default: [] },
  startedAt: { type: Date, required: true },
  submittedAt: { type: Date, default: null },
  durationSec: { type: Number, min: 0, default: null },
}, { timestamps: true });

attemptSchema.index({ user: 1, createdAt: -1 });

export default mongoose.models.Attempt || mongoose.model('Attempt', attemptSchema);
