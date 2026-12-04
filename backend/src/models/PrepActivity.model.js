import mongoose from 'mongoose';

const prepActivitySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  activityKey: { type: String, sparse: true, unique: true },
  kind: { type: String, enum: ['assessment', 'interview'], required: true },
  category: { type: String, required: true, trim: true, maxlength: 40 },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  score: { type: Number, required: true, min: 0, max: 100 },
  correct: { type: Number, min: 0 },
  total: { type: Number, min: 0 },
  strengths: { type: [String], default: [], validate: (items) => items.length <= 10 },
  weakAreas: { type: [String], default: [], validate: (items) => items.length <= 10 },
}, { timestamps: true });

prepActivitySchema.index({ userId: 1, createdAt: -1 });

const PrepActivity = mongoose.models.PrepActivity || mongoose.model('PrepActivity', prepActivitySchema);

export default PrepActivity;
